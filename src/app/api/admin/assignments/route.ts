import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { roles } = session.user;
    if (!roles.includes("ADMINISTRATOR") && !roles.includes("SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const reports = await prisma.report.findMany({
      where: { status: "SUBMITTED" },
      include: {
        scientist: { select: { id: true, name: true, division: true } },
        cycle: { select: { name: true } },
      },
      orderBy: { submittedAt: "desc" },
    });

    return NextResponse.json(reports);
  } catch (error) {
    console.error("Error fetching submitted reports:", error);
    return NextResponse.json(
      { error: "Failed to fetch submitted reports" },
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

    const { roles } = session.user;
    if (!roles.includes("ADMINISTRATOR") && !roles.includes("SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { reportId, evaluatorIds } = body;

    if (!reportId || !evaluatorIds?.length) {
      return NextResponse.json(
        { error: "reportId and evaluatorIds are required" },
        { status: 400 }
      );
    }

    const report = await prisma.report.findUnique({
      where: { id: reportId },
    });

    if (!report) {
      return NextResponse.json(
        { error: "Report not found" },
        { status: 404 }
      );
    }

    if (report.status !== "SUBMITTED") {
      return NextResponse.json(
        { error: "Report is not in SUBMITTED status" },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      for (const evaluatorId of evaluatorIds) {
        await tx.evaluation.create({
          data: {
            reportId,
            evaluatorId,
            status: "PENDING",
          },
        });
      }

      await tx.report.update({
        where: { id: reportId },
        data: { status: "UNDER_COLLEGIUM_REVIEW" },
      });
    });

    const updatedReport = await prisma.report.findUnique({
      where: { id: reportId },
      include: {
        evaluations: {
          include: {
            evaluator: { select: { name: true } },
          },
        },
      },
    });

    return NextResponse.json(updatedReport, { status: 201 });
  } catch (error) {
    console.error("Error assigning collegium:", error);
    return NextResponse.json(
      { error: "Failed to assign collegium members" },
      { status: 500 }
    );
  }
}
