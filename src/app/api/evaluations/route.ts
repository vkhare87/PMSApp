import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: userId } = session.user;

    const evaluations = await prisma.evaluation.findMany({
      where: { evaluatorId: userId },
      include: {
        report: {
          include: {
            scientist: { select: { name: true, division: true } },
            cycle: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(evaluations);
  } catch (error) {
    console.error("Error fetching evaluations:", error);
    return NextResponse.json(
      { error: "Failed to fetch evaluations" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: userId, roles } = session.user;

    if (!roles.includes("ADMINISTRATOR")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { reportId, evaluatorId } = body;

    if (!reportId || !evaluatorId) {
      return NextResponse.json(
        { error: "reportId and evaluatorId are required" },
        { status: 400 }
      );
    }

    const report = await prisma.report.findUnique({
      where: { id: reportId },
      select: { id: true, status: true, scientistId: true },
    });

    if (!report) {
      return NextResponse.json(
        { error: "Report not found" },
        { status: 404 }
      );
    }

    const evaluation = await prisma.evaluation.create({
      data: {
        reportId,
        evaluatorId,
        status: "PENDING",
      },
      include: {
        report: {
          include: {
            scientist: { select: { name: true } },
            cycle: { select: { name: true } },
          },
        },
      },
    });

    // Update report status to UNDER_COLLEGIUM_REVIEW if currently SUBMITTED
    if (report.status === "SUBMITTED") {
      await prisma.report.update({
        where: { id: reportId },
        data: { status: "UNDER_COLLEGIUM_REVIEW" },
      });
    }

    await createAuditLog({
      userId,
      action: "EVALUATION_ASSIGNED",
      entityType: "Evaluation",
      entityId: evaluation.id,
      details: { reportId, evaluatorId },
    });

    await createNotification({
      userId: evaluatorId,
      title: "New Evaluation Assignment",
      message: `You have been assigned to evaluate the report for ${evaluation.report.scientist.name}.`,
      link: `/evaluate/${reportId}`,
    });

    return NextResponse.json(evaluation, { status: 201 });
  } catch (error) {
    console.error("Error creating evaluation:", error);
    return NextResponse.json(
      { error: "Failed to create evaluation" },
      { status: 500 }
    );
  }
}
