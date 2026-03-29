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

    const { roles } = session.user as any;
    if (!roles.includes("SUPER_ADMIN")) {
      return NextResponse.json(
        { error: "Forbidden: Only SUPER_ADMIN can manually override assignments" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { reportId, collegiumId } = body;

    if (!reportId || !collegiumId) {
      return NextResponse.json(
        { error: "reportId and collegiumId are required" },
        { status: 400 }
      );
    }

    // Verify the report exists
    const report = await prisma.report.findUnique({
      where: { id: reportId },
      include: {
        scientist: { select: { id: true, name: true } },
      },
    });

    if (!report) {
      return NextResponse.json(
        { error: "Report not found" },
        { status: 404 }
      );
    }

    // Verify the collegium exists and get its members
    const collegium = await prisma.collegium.findUnique({
      where: { id: collegiumId },
      include: {
        members: {
          include: {
            user: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (!collegium) {
      return NextResponse.json(
        { error: "Collegium not found" },
        { status: 404 }
      );
    }

    // Get collegium members excluding the scientist themselves
    const evaluatorMembers = collegium.members.filter(
      (m) => m.userId !== report.scientistId
    );

    if (evaluatorMembers.length === 0) {
      return NextResponse.json(
        { error: "No collegium members available to evaluate (excluding the scientist)" },
        { status: 400 }
      );
    }

    // Delete existing evaluations and create new ones in a transaction
    await prisma.$transaction(async (tx) => {
      // Delete all existing evaluations for this report
      await tx.evaluation.deleteMany({
        where: { reportId },
      });

      // Create new evaluations for each collegium member
      for (const member of evaluatorMembers) {
        await tx.evaluation.create({
          data: {
            reportId,
            evaluatorId: member.userId,
            status: "PENDING",
          },
        });
      }

      // Update report status to UNDER_COLLEGIUM_REVIEW
      await tx.report.update({
        where: { id: reportId },
        data: { status: "UNDER_COLLEGIUM_REVIEW" },
      });
    });

    // Fetch the updated report with evaluations
    const updatedReport = await prisma.report.findUnique({
      where: { id: reportId },
      include: {
        scientist: { select: { id: true, name: true } },
        evaluations: {
          include: {
            evaluator: { select: { id: true, name: true } },
          },
        },
      },
    });

    return NextResponse.json({
      message: `Report manually reassigned to collegium "${collegium.name}"`,
      report: updatedReport,
      collegiumName: collegium.name,
      evaluatorsAssigned: evaluatorMembers.length,
    });
  } catch (error) {
    console.error("Error in manual collegium override:", error);
    return NextResponse.json(
      { error: "Failed to manually assign report to collegium" },
      { status: 500 }
    );
  }
}
