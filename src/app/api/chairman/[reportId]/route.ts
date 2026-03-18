import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit";
import { notifyByRole } from "@/lib/notifications";
import { calculateCollegiumAverage } from "@/lib/scoring";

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
    if (!roles.includes("COLLEGIUM_CHAIRMAN")) {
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
      },
    });

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    const collegiumAverage = calculateCollegiumAverage(report.evaluations);

    return NextResponse.json({
      ...report,
      collegiumAverage,
    });
  } catch (error) {
    console.error("Error fetching chairman report:", error);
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
    if (!roles.includes("COLLEGIUM_CHAIRMAN")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { reportId } = await params;

    const report = await prisma.report.findUnique({
      where: { id: reportId },
      include: {
        evaluations: true,
        scientist: { select: { name: true } },
      },
    });

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    if (report.status !== "CHAIRMAN_REVIEW") {
      return NextResponse.json(
        { error: "Report is not in CHAIRMAN_REVIEW status" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { recommendedMin, recommendedMax, comments } = body;

    if (
      typeof recommendedMin !== "number" ||
      typeof recommendedMax !== "number"
    ) {
      return NextResponse.json(
        { error: "recommendedMin and recommendedMax are required numbers" },
        { status: 400 }
      );
    }

    if (recommendedMin < 0.5 || recommendedMin > 1.1) {
      return NextResponse.json(
        { error: "recommendedMin must be between 0.5 and 1.1" },
        { status: 400 }
      );
    }

    if (recommendedMax < 0.5 || recommendedMax > 1.1) {
      return NextResponse.json(
        { error: "recommendedMax must be between 0.5 and 1.1" },
        { status: 400 }
      );
    }

    if (recommendedMin > recommendedMax) {
      return NextResponse.json(
        { error: "recommendedMin must be less than or equal to recommendedMax" },
        { status: 400 }
      );
    }

    const collegiumAverage = calculateCollegiumAverage(report.evaluations);

    const chairmanReview = await prisma.chairmanReview.upsert({
      where: { reportId },
      create: {
        reportId,
        chairmanId: userId,
        collegiumAverage,
        recommendedMin,
        recommendedMax,
        comments: comments || null,
        completedAt: new Date(),
      },
      update: {
        collegiumAverage,
        recommendedMin,
        recommendedMax,
        comments: comments || null,
        completedAt: new Date(),
      },
    });

    await prisma.report.update({
      where: { id: reportId },
      data: { status: "EMPOWERED_COMMITTEE_REVIEW" },
    });

    await createAuditLog({
      userId,
      action: "CHAIRMAN_REVIEW_SUBMITTED",
      entityType: "ChairmanReview",
      entityId: chairmanReview.id,
      details: {
        reportId,
        collegiumAverage,
        recommendedMin,
        recommendedMax,
      },
    });

    await notifyByRole("EMPOWERED_COMMITTEE", {
      title: "Report Ready for Committee Review",
      message: `Chairman has completed review for ${report.scientist.name}'s report. Recommended range: ${recommendedMin}-${recommendedMax}.`,
      link: `/committee/${reportId}`,
    });

    return NextResponse.json(chairmanReview);
  } catch (error) {
    console.error("Error submitting chairman review:", error);
    return NextResponse.json(
      { error: "Failed to submit chairman review" },
      { status: 500 }
    );
  }
}
