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

    // 1. Pending Submissions: scientists with no report or DRAFT report
    const scientists = await prisma.user.findMany({
      where: {
        roles: { some: { name: "SCIENTIST" } },
      },
      include: {
        reports: {
          where: { cycleId },
        },
      },
    });

    const pendingSubmissions = scientists.filter(
      (s) => s.reports.length === 0 || s.reports.some((r) => r.status === "DRAFT")
    ).length;

    // 2. Pending Evaluations: count of PENDING evaluations for this cycle
    const pendingEvaluations = await prisma.evaluation.count({
      where: {
        status: "PENDING",
        report: { cycleId },
      },
    });

    // 3. Pending Chairman: reports UNDER_COLLEGIUM_REVIEW with all evaluations COMPLETED but no chairman review
    const reportsForChairman = await prisma.report.findMany({
      where: {
        cycleId,
        status: "UNDER_COLLEGIUM_REVIEW",
        chairmanReview: null,
      },
      include: {
        evaluations: true,
      },
    });

    const pendingChairman = reportsForChairman.filter(
      (r) =>
        r.evaluations.length > 0 &&
        r.evaluations.every((e) => e.status === "COMPLETED")
    ).length;

    // 4. Pending Committee: reports in CHAIRMAN_REVIEWED status with no committee decision
    const pendingCommittee = await prisma.report.count({
      where: {
        cycleId,
        status: "CHAIRMAN_REVIEWED",
        committeeDecision: null,
      },
    });

    return NextResponse.json({
      pendingSubmissions,
      pendingEvaluations,
      pendingChairman,
      pendingCommittee,
    });
  } catch (error) {
    console.error("Error fetching reminder stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch reminder stats" },
      { status: 500 }
    );
  }
}
