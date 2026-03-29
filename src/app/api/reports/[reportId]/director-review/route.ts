import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ reportId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: directorId, roles } = session.user as any;

    if (!roles.includes("EMPOWERED_COMMITTEE") && !roles.includes("ADMINISTRATOR") && !roles.includes("SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { reportId } = await params;
    const body = await request.json();
    const { comments } = body;

    const report = await prisma.report.findUnique({
      where: { id: reportId },
      select: { id: true, reportType: true, status: true },
    });

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    if (report.reportType !== "SCIENTIST_G") {
      return NextResponse.json(
        { error: "Director review is only for Scientist G reports" },
        { status: 400 }
      );
    }

    if (report.status !== "UNDER_DIRECTOR_REVIEW") {
      return NextResponse.json(
        { error: "Report is not pending Director review" },
        { status: 400 }
      );
    }

    // Upsert the review and finalize the report in a transaction
    const [directorReview] = await prisma.$transaction([
      prisma.directorReview.upsert({
        where: { reportId },
        create: {
          reportId,
          directorId,
          comments: comments || null,
          reviewedAt: new Date(),
        },
        update: {
          directorId,
          comments: comments || null,
          reviewedAt: new Date(),
        },
      }),
      prisma.report.update({
        where: { id: reportId },
        data: { status: "FINALIZED" },
      }),
    ]);

    await createAuditLog({
      userId: directorId,
      action: "DIRECTOR_REVIEW_COMPLETED",
      entityType: "Report",
      entityId: reportId,
    });

    return NextResponse.json(directorReview);
  } catch (error) {
    console.error("Error submitting director review:", error);
    return NextResponse.json(
      { error: "Failed to submit director review" },
      { status: 500 }
    );
  }
}
