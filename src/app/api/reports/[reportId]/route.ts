import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ reportId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { reportId } = await params;
    const { id: userId, roles } = session.user;

    const report = await prisma.report.findUnique({
      where: { id: reportId },
      include: {
        cycle: true,
        scientist: { select: { id: true, name: true } },
        sections: true,
        annexures: true,
      },
    });

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    const isOwner = report.scientistId === userId;
    const isAdmin = roles.includes("ADMINISTRATOR");
    const isCollegium = roles.includes("COLLEGIUM");
    const isChairman = roles.includes("CHAIRMAN");
    const isCommittee = roles.includes("COMMITTEE");

    if (!isOwner && !isAdmin && !isCollegium && !isChairman && !isCommittee) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(report);
  } catch (error) {
    console.error("Error fetching report:", error);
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

    const { reportId } = await params;
    const { id: userId } = session.user;

    const report = await prisma.report.findUnique({
      where: { id: reportId },
    });

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    if (report.scientistId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (report.status !== "DRAFT") {
      return NextResponse.json(
        { error: "Only DRAFT reports can be updated" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { periodFrom, periodTo, selfScore } = body;

    const updatedReport = await prisma.report.update({
      where: { id: reportId },
      data: {
        ...(periodFrom !== undefined && { periodFrom: new Date(periodFrom) }),
        ...(periodTo !== undefined && { periodTo: new Date(periodTo) }),
        ...(selfScore !== undefined && { selfScore }),
      },
    });

    return NextResponse.json(updatedReport);
  } catch (error) {
    console.error("Error updating report:", error);
    return NextResponse.json(
      { error: "Failed to update report" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ reportId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { reportId } = await params;
    const { id: userId } = session.user;

    const report = await prisma.report.findUnique({
      where: { id: reportId },
    });

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    if (report.scientistId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (report.status !== "DRAFT") {
      return NextResponse.json(
        { error: "Only DRAFT reports can be deleted" },
        { status: 400 }
      );
    }

    await prisma.$transaction([
      prisma.reportSection.deleteMany({ where: { reportId } }),
      prisma.annexure.deleteMany({ where: { reportId } }),
      prisma.report.delete({ where: { id: reportId } }),
    ]);

    await createAuditLog({
      userId,
      action: "REPORT_DELETED",
      entityType: "Report",
      entityId: reportId,
    });

    return NextResponse.json({ message: "Report deleted" });
  } catch (error) {
    console.error("Error deleting report:", error);
    return NextResponse.json(
      { error: "Failed to delete report" },
      { status: 500 }
    );
  }
}
