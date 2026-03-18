import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";
import { validateFinalDecision } from "@/lib/scoring";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ reportId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { roles } = session.user;
    if (!roles.includes("EMPOWERED_COMMITTEE")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { reportId } = await params;

    const report = await prisma.report.findUnique({
      where: { id: reportId },
      include: {
        cycle: true,
        scientist: { select: { id: true, name: true, division: true, designation: true } },
        evaluations: {
          include: {
            evaluator: { select: { id: true, name: true } },
          },
        },
        chairmanReview: {
          include: {
            chairman: { select: { id: true, name: true } },
          },
        },
        committeeDecision: {
          include: {
            member: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    return NextResponse.json(report);
  } catch (error) {
    console.error("Error fetching committee report:", error);
    return NextResponse.json(
      { error: "Failed to fetch report" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ reportId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: userId, roles } = session.user;
    if (!roles.includes("EMPOWERED_COMMITTEE")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { reportId } = await params;

    const report = await prisma.report.findUnique({
      where: { id: reportId },
      include: {
        chairmanReview: true,
        scientist: { select: { id: true, name: true } },
      },
    });

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    if (report.status !== "EMPOWERED_COMMITTEE_REVIEW") {
      return NextResponse.json(
        { error: "Report is not in EMPOWERED_COMMITTEE_REVIEW status" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { decision, finalScore, justification } = body;

    if (!["CONCUR", "UPGRADE", "DOWNGRADE"].includes(decision)) {
      return NextResponse.json(
        { error: "Decision must be CONCUR, UPGRADE, or DOWNGRADE" },
        { status: 400 }
      );
    }

    if (typeof finalScore !== "number" || finalScore < 0.5 || finalScore > 1.1) {
      return NextResponse.json(
        { error: "finalScore must be a number between 0.5 and 1.1" },
        { status: 400 }
      );
    }

    if (!justification || typeof justification !== "string") {
      return NextResponse.json(
        { error: "Justification is required" },
        { status: 400 }
      );
    }

    if (justification.trim().length < 50) {
      return NextResponse.json(
        { error: "Justification must be at least 50 characters" },
        { status: 400 }
      );
    }

    // Validate decision consistency - warn but allow (committee has final authority)
    let warning: string | undefined;
    if (report.chairmanReview) {
      const validation = validateFinalDecision(
        decision,
        finalScore,
        report.chairmanReview.recommendedMin!,
        report.chairmanReview.recommendedMax!
      );
      if (!validation.valid) {
        warning = validation.reason;
      }
    }

    const committeeDecision = await prisma.committeeDecision.upsert({
      where: { reportId },
      create: {
        reportId,
        memberId: userId,
        decision,
        finalScore,
        justification: justification.trim(),
        completedAt: new Date(),
      },
      update: {
        decision,
        finalScore,
        justification: justification.trim(),
        completedAt: new Date(),
      },
    });

    await prisma.report.update({
      where: { id: reportId },
      data: { status: "FINALIZED" },
    });

    await createAuditLog({
      userId,
      action: "COMMITTEE_DECISION_SUBMITTED",
      entityType: "CommitteeDecision",
      entityId: committeeDecision.id,
      details: {
        reportId,
        decision,
        finalScore,
        warning,
      },
    });

    await createNotification({
      userId: report.scientistId,
      title: "Performance Report Finalized",
      message: `Your performance report has been finalized with a score of ${finalScore}. Decision: ${decision}.`,
      link: `/reports/${reportId}`,
    });

    return NextResponse.json({
      ...committeeDecision,
      ...(warning && { warning }),
    });
  } catch (error) {
    console.error("Error submitting committee decision:", error);
    return NextResponse.json(
      { error: "Failed to submit committee decision" },
      { status: 500 }
    );
  }
}
