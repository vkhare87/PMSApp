import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: adminId, roles } = session.user;
    if (!roles.includes("ADMINISTRATOR") && !roles.includes("SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { reportIds } = await request.json();

    if (!Array.isArray(reportIds) || reportIds.length === 0) {
      return NextResponse.json(
        { error: "reportIds must be a non-empty array" },
        { status: 400 }
      );
    }

    // Fetch all reports with their committee decisions and cycle info
    const reports = await prisma.report.findMany({
      where: {
        id: { in: reportIds },
      },
      include: {
        cycle: { select: { id: true, name: true } },
        scientist: { select: { id: true, name: true } },
        committeeDecision: {
          select: { decision: true, finalScore: true },
        },
        scoreIntimation: { select: { id: true } },
      },
    });

    const results: {
      reportId: string;
      success: boolean;
      error?: string;
    }[] = [];

    for (const report of reports) {
      // Validate: must be FINALIZED
      if (report.status !== "FINALIZED") {
        results.push({
          reportId: report.id,
          success: false,
          error: `Report is not finalized (status: ${report.status})`,
        });
        continue;
      }

      // Validate: must have a committee decision
      if (!report.committeeDecision) {
        results.push({
          reportId: report.id,
          success: false,
          error: "Report has no committee decision",
        });
        continue;
      }

      // Skip if already intimated
      if (report.scoreIntimation) {
        results.push({
          reportId: report.id,
          success: false,
          error: "Score already intimated",
        });
        continue;
      }

      const { decision, finalScore } = report.committeeDecision;

      // Create ScoreIntimation and Notification in a transaction
      await prisma.$transaction([
        prisma.scoreIntimation.create({
          data: {
            reportId: report.id,
            scientistId: report.scientistId,
            cycleId: report.cycleId,
            finalScore,
            decision,
            intimatedBy: adminId,
          },
        }),
        prisma.notification.create({
          data: {
            userId: report.scientistId,
            title: `Performance Score Intimation - ${report.cycle.name}`,
            message: `Your performance evaluation for ${report.cycle.name} has been finalized. Final Score: ${finalScore}. Decision: ${decision}. Please acknowledge the receipt.`,
            link: `/reports/${report.id}`,
            type: "SCORE_INTIMATION",
          },
        }),
      ]);

      results.push({ reportId: report.id, success: true });
    }

    // Check for reportIds not found in the database
    const foundIds = new Set(reports.map((r) => r.id));
    for (const id of reportIds) {
      if (!foundIds.has(id)) {
        results.push({
          reportId: id,
          success: false,
          error: "Report not found",
        });
      }
    }

    const successCount = results.filter((r) => r.success).length;
    const failureCount = results.filter((r) => !r.success).length;

    return NextResponse.json({
      summary: {
        total: reportIds.length,
        success: successCount,
        failed: failureCount,
      },
      results,
    });
  } catch (error) {
    console.error("Error intimating scores:", error);
    return NextResponse.json(
      { error: "Failed to intimate scores" },
      { status: 500 }
    );
  }
}
