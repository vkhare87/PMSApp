import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit";
import { notifyByRole } from "@/lib/notifications";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ reportId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { reportId } = await params;
    const { id: userId, name: userName } = session.user;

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
        { error: "Only DRAFT reports can be submitted" },
        { status: 400 }
      );
    }

    const isScientistGReport = report.reportType === "SCIENTIST_G";
    const newStatus = isScientistGReport ? "UNDER_DIRECTOR_REVIEW" : "SUBMITTED";

    const updatedReport = await prisma.report.update({
      where: { id: reportId },
      data: {
        status: newStatus,
        submittedAt: new Date(),
      },
      include: {
        cycle: { select: { name: true } },
        scientist: { select: { name: true } },
      },
    });

    await createAuditLog({
      userId,
      action: "REPORT_SUBMITTED",
      entityType: "Report",
      entityId: reportId,
      details: { reportType: report.reportType, newStatus },
    });

    if (isScientistGReport) {
      await notifyByRole("EMPOWERED_COMMITTEE", {
        title: "Scientist G Report Submitted",
        message: `${userName} has submitted a work report for Director review.`,
        link: `/director`,
      });
    } else {
      await notifyByRole("ADMINISTRATOR", {
        title: "Report Submitted",
        message: `${userName} has submitted a report for review.`,
        link: `/admin/assignments`,
      });
    }

    return NextResponse.json(updatedReport);
  } catch (error) {
    console.error("Error submitting report:", error);
    return NextResponse.json(
      { error: "Failed to submit report" },
      { status: 500 }
    );
  }
}
