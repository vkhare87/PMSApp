import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { roles } = session.user;
    if (!roles.includes("ADMINISTRATOR") && !roles.includes("SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const cycleId = searchParams.get("cycleId");

    if (!cycleId) {
      return NextResponse.json(
        { error: "cycleId query parameter is required" },
        { status: 400 }
      );
    }

    // Verify cycle exists
    const cycle = await prisma.appraisalCycle.findUnique({
      where: { id: cycleId },
    });

    if (!cycle) {
      return NextResponse.json({ error: "Cycle not found" }, { status: 404 });
    }

    const reports = await prisma.report.findMany({
      where: {
        cycleId,
        status: "FINALIZED",
      },
      include: {
        scientist: {
          select: {
            id: true,
            name: true,
            employeeId: true,
            designation: true,
            division: true,
          },
        },
        evaluations: {
          where: { status: "COMPLETED" },
          select: {
            id: true,
            evaluatorId: true,
            overallScore: true,
            evaluator: { select: { name: true } },
          },
        },
        chairmanReview: {
          select: {
            id: true,
            collegiumAverage: true,
            recommendedMin: true,
            recommendedMax: true,
          },
        },
        committeeDecision: {
          select: {
            id: true,
            decision: true,
            finalScore: true,
          },
        },
        scoreIntimation: {
          select: {
            id: true,
            intimatedAt: true,
            acknowledged: true,
            acknowledgedAt: true,
          },
        },
      },
      orderBy: {
        scientist: { name: "asc" },
      },
    });

    // Compute summary stats
    const totalFinalized = reports.length;
    const intimated = reports.filter((r) => r.scoreIntimation !== null).length;
    const acknowledged = reports.filter(
      (r) => r.scoreIntimation?.acknowledged === true
    ).length;

    // Transform reports for the response
    const scoreData = reports.map((report) => {
      const evalScores = report.evaluations
        .map((e) => e.overallScore)
        .filter((s): s is number => s !== null);
      const collegiumAvg =
        evalScores.length > 0
          ? evalScores.reduce((a, b) => a + b, 0) / evalScores.length
          : null;

      return {
        reportId: report.id,
        scientist: {
          id: report.scientist.id,
          name: report.scientist.name,
          employeeId: report.scientist.employeeId,
          designation: report.scientist.designation,
          division: report.scientist.division,
        },
        evaluations: report.evaluations.map((e) => ({
          evaluatorName: e.evaluator.name,
          overallScore: e.overallScore,
        })),
        collegiumAverage: report.chairmanReview?.collegiumAverage ?? collegiumAvg,
        chairmanReview: report.chairmanReview
          ? {
              recommendedMin: report.chairmanReview.recommendedMin,
              recommendedMax: report.chairmanReview.recommendedMax,
            }
          : null,
        committeeDecision: report.committeeDecision
          ? {
              decision: report.committeeDecision.decision,
              finalScore: report.committeeDecision.finalScore,
            }
          : null,
        scoreIntimation: report.scoreIntimation
          ? {
              id: report.scoreIntimation.id,
              intimatedAt: report.scoreIntimation.intimatedAt,
              acknowledged: report.scoreIntimation.acknowledged,
              acknowledgedAt: report.scoreIntimation.acknowledgedAt,
            }
          : null,
      };
    });

    return NextResponse.json({
      cycle: { id: cycle.id, name: cycle.name },
      summary: { totalFinalized, intimated, acknowledged },
      reports: scoreData,
    });
  } catch (error) {
    console.error("Error fetching score overview:", error);
    return NextResponse.json(
      { error: "Failed to fetch score overview" },
      { status: 500 }
    );
  }
}
