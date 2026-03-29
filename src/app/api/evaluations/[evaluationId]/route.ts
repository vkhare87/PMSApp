import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit";
import { calculateOverallScore } from "@/lib/scoring";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ evaluationId: string }> }
) {
  try {
    const { evaluationId } = await params;

    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: userId, roles } = session.user;

    const evaluation = await prisma.evaluation.findUnique({
      where: { id: evaluationId },
      include: {
        report: {
          include: {
            scientist: {
              select: {
                name: true,
                employeeId: true,
                designation: true,
                division: true,
              },
            },
            cycle: { select: { name: true } },
            sections: true,
          },
        },
      },
    });

    if (!evaluation) {
      return NextResponse.json(
        { error: "Evaluation not found" },
        { status: 404 }
      );
    }

    // Only the assigned evaluator or an admin can view
    if (
      evaluation.evaluatorId !== userId &&
      !roles.includes("ADMINISTRATOR")
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(evaluation);
  } catch (error) {
    console.error("Error fetching evaluation:", error);
    return NextResponse.json(
      { error: "Failed to fetch evaluation" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ evaluationId: string }> }
) {
  try {
    const { evaluationId } = await params;

    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: userId } = session.user;

    const evaluation = await prisma.evaluation.findUnique({
      where: { id: evaluationId },
      select: { id: true, evaluatorId: true, reportId: true, status: true },
    });

    if (!evaluation) {
      return NextResponse.json(
        { error: "Evaluation not found" },
        { status: 404 }
      );
    }

    if (evaluation.evaluatorId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (evaluation.status === "COMPLETED") {
      return NextResponse.json(
        { error: "Evaluation already completed" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const {
      rdScore,
      publicationsScore,
      financialScore,
      fieldWorkScore,
      policyScore,
      hrdScore,
      awardsScore,
      personalityScore,
      logicalThinkingScore,
      leadershipScore,
      communicationScore,
      crisisHandlingScore,
      comments,
    } = body;

    const overallScore = calculateOverallScore({
      rdScore,
      publicationsScore,
      financialScore,
      fieldWorkScore,
      policyScore,
      hrdScore,
      awardsScore,
    });

    const updated = await prisma.evaluation.update({
      where: { id: evaluationId },
      data: {
        rdScore,
        publicationsScore,
        financialScore,
        fieldWorkScore,
        policyScore,
        hrdScore,
        awardsScore,
        personalityScore,
        logicalThinkingScore,
        leadershipScore,
        communicationScore,
        crisisHandlingScore,
        overallScore,
        comments,
        status: "COMPLETED",
        completedAt: new Date(),
      },
    });

    await createAuditLog({
      userId,
      action: "EVALUATION_COMPLETED",
      entityType: "Evaluation",
      entityId: evaluationId,
      details: { reportId: evaluation.reportId, overallScore },
    });

    // Check if all evaluations for this report are now COMPLETED (single count query)
    const pendingCount = await prisma.evaluation.count({
      where: { reportId: evaluation.reportId, status: { not: "COMPLETED" } },
    });

    const allCompleted = pendingCount === 0;

    if (allCompleted) {
      // Transition report to CHAIRMAN_REVIEW
      const totalEvaluations = await prisma.evaluation.count({
        where: { reportId: evaluation.reportId },
      });
      await prisma.report.update({
        where: { id: evaluation.reportId },
        data: { status: "CHAIRMAN_REVIEW" },
      });

      await createAuditLog({
        userId,
        action: "ALL_EVALUATIONS_COMPLETED",
        entityType: "Report",
        entityId: evaluation.reportId,
        details: { totalEvaluations },
      });

      // Notify collegium chairmen
      const { notifyByRole } = await import("@/lib/notifications");
      await notifyByRole("COLLEGIUM_CHAIRMAN", {
        title: "Report Ready for Chairman Review",
        message: `All collegium evaluations have been completed. Please review and assign the recommended range.`,
        link: `/chairman/${evaluation.reportId}`,
      });
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating evaluation:", error);
    return NextResponse.json(
      { error: "Failed to update evaluation" },
      { status: 500 }
    );
  }
}
