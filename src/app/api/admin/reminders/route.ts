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

    const { roles } = session.user;
    if (!roles.includes("ADMINISTRATOR") && !roles.includes("SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { type, cycleId, message } = body as {
      type: "SUBMISSION" | "EVALUATION" | "CHAIRMAN" | "COMMITTEE";
      cycleId: string;
      message?: string;
    };

    if (!type || !cycleId) {
      return NextResponse.json(
        { error: "type and cycleId are required" },
        { status: 400 }
      );
    }

    const cycle = await prisma.appraisalCycle.findUnique({
      where: { id: cycleId },
    });

    if (!cycle) {
      return NextResponse.json(
        { error: "Cycle not found" },
        { status: 404 }
      );
    }

    let notifications: { userId: string; title: string; message: string; link?: string }[] = [];

    if (type === "SUBMISSION") {
      // Scientists with SCIENTIST role who have no report or DRAFT report for this cycle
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

      const pendingScientists = scientists.filter(
        (s) => s.reports.length === 0 || s.reports.some((r) => r.status === "DRAFT")
      );

      notifications = pendingScientists.map((s) => ({
        userId: s.id,
        title: "Reminder: Submit Your Work Report",
        message:
          message ||
          `Please submit your work report for the appraisal cycle "${cycle.name}". Your report is pending submission.`,
        link: "/scientist/report",
      }));
    } else if (type === "EVALUATION") {
      // Collegium members who have PENDING evaluations for reports in this cycle
      const pendingEvaluations = await prisma.evaluation.findMany({
        where: {
          status: "PENDING",
          report: { cycleId },
        },
        include: {
          evaluator: true,
          report: {
            include: { scientist: true },
          },
        },
      });

      // Group by evaluator to send one notification per evaluator
      const evaluatorMap = new Map<string, { name: string; count: number }>();
      for (const ev of pendingEvaluations) {
        const existing = evaluatorMap.get(ev.evaluatorId);
        if (existing) {
          existing.count++;
        } else {
          evaluatorMap.set(ev.evaluatorId, {
            name: ev.evaluator.name,
            count: 1,
          });
        }
      }

      notifications = Array.from(evaluatorMap.entries()).map(
        ([evaluatorId, { count }]) => ({
          userId: evaluatorId,
          title: "Reminder: Complete Pending Evaluations",
          message:
            message ||
            `You have ${count} pending evaluation(s) for the appraisal cycle "${cycle.name}". Please complete them at your earliest convenience.`,
          link: "/collegium/evaluations",
        })
      );
    } else if (type === "CHAIRMAN") {
      // Reports that are UNDER_COLLEGIUM_REVIEW where all evaluations are COMPLETED but no chairman review yet
      const reports = await prisma.report.findMany({
        where: {
          cycleId,
          status: "UNDER_COLLEGIUM_REVIEW",
          chairmanReview: null,
          evaluations: {
            every: { status: "COMPLETED" },
            some: {}, // ensure at least one evaluation exists
          },
        },
        include: {
          evaluations: {
            include: {
              evaluator: {
                include: {
                  collegiumMemberships: {
                    where: { role: "CHAIRMAN" },
                  },
                },
              },
            },
          },
        },
      });

      // Find chairmen from collegium assignments for this cycle
      const chairmen = await prisma.collegiumMember.findMany({
        where: {
          role: "CHAIRMAN",
          collegium: { cycleId },
        },
        include: { user: true },
      });

      const chairmanIds = new Set(chairmen.map((c) => c.userId));

      notifications = Array.from(chairmanIds).map((chairmanId) => ({
        userId: chairmanId,
        title: "Reminder: Chairman Review Pending",
        message:
          message ||
          `There are reports awaiting your chairman review for the appraisal cycle "${cycle.name}". Please complete the review process.`,
        link: "/chairman/reviews",
      }));
    } else if (type === "COMMITTEE") {
      // Reports in CHAIRMAN_REVIEWED status awaiting committee decision
      const pendingReports = await prisma.report.findMany({
        where: {
          cycleId,
          status: "CHAIRMAN_REVIEWED",
          committeeDecision: null,
        },
      });

      if (pendingReports.length > 0) {
        // Find all empowered committee members
        const committeeMembers = await prisma.user.findMany({
          where: {
            roles: { some: { name: "EMPOWERED_COMMITTEE" } },
          },
        });

        notifications = committeeMembers.map((m) => ({
          userId: m.id,
          title: "Reminder: Committee Decision Pending",
          message:
            message ||
            `There are ${pendingReports.length} report(s) awaiting empowered committee decision for the appraisal cycle "${cycle.name}".`,
          link: "/committee/decisions",
        }));
      }
    } else {
      return NextResponse.json(
        { error: "Invalid reminder type" },
        { status: 400 }
      );
    }

    if (notifications.length === 0) {
      return NextResponse.json({
        sent: 0,
        message: "No pending items found for this reminder type",
      });
    }

    // Create all notifications
    const created = await prisma.notification.createMany({
      data: notifications.map((n) => ({
        userId: n.userId,
        title: n.title,
        message: n.message,
        type: "REMINDER",
        link: n.link,
      })),
    });

    return NextResponse.json({
      sent: created.count,
      message: `Successfully sent ${created.count} reminder(s)`,
    });
  } catch (error) {
    console.error("Error sending reminders:", error);
    return NextResponse.json(
      { error: "Failed to send reminders" },
      { status: 500 }
    );
  }
}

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

    const reminders = await prisma.notification.findMany({
      where: { type: "REMINDER" },
      include: {
        user: {
          select: { id: true, name: true, email: true, employeeId: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json(reminders);
  } catch (error) {
    console.error("Error fetching reminder history:", error);
    return NextResponse.json(
      { error: "Failed to fetch reminder history" },
      { status: 500 }
    );
  }
}
