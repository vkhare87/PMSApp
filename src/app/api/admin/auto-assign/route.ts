import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { roles } = session.user as any;
    if (!roles.includes("ADMINISTRATOR") && !roles.includes("SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Find all submitted reports
    const submittedReports = await prisma.report.findMany({
      where: { status: "SUBMITTED" },
      include: {
        scientist: {
          select: {
            id: true,
            name: true,
            division: true,
            coreArea: true,
          },
        },
        cycle: { select: { id: true, name: true } },
      },
    });

    if (submittedReports.length === 0) {
      return NextResponse.json({
        message: "No submitted reports found to assign",
        assigned: 0,
        skipped: 0,
        details: [],
      });
    }

    const results: Array<{
      reportId: string;
      scientistName: string;
      collegiumName: string | null;
      evaluatorsAssigned: number;
      status: "assigned" | "skipped";
      reason?: string;
    }> = [];

    for (const report of submittedReports) {
      // Look up the scientist's collegium assignment from CollegiumScientist table
      const collegiumAssignment = await prisma.collegiumScientist.findFirst({
        where: {
          userId: report.scientistId,
          collegium: { cycleId: report.cycleId },
        },
        include: {
          collegium: {
            include: {
              members: {
                include: {
                  user: {
                    select: { id: true, name: true },
                  },
                },
              },
            },
          },
        },
      });

      if (!collegiumAssignment) {
        results.push({
          reportId: report.id,
          scientistName: report.scientist.name,
          collegiumName: null,
          evaluatorsAssigned: 0,
          status: "skipped",
          reason:
            "No collegium assignment found for this scientist in the current cycle",
        });
        continue;
      }

      const matchedCollegium = collegiumAssignment.collegium;

      // Get collegium members (they are the evaluators)
      const evaluatorMembers = matchedCollegium.members.filter(
        (m) => m.userId !== report.scientistId
      );

      if (evaluatorMembers.length === 0) {
        results.push({
          reportId: report.id,
          scientistName: report.scientist.name,
          collegiumName: matchedCollegium.name,
          evaluatorsAssigned: 0,
          status: "skipped",
          reason: "No collegium members available to evaluate",
        });
        continue;
      }

      // Create evaluations and update report status in a transaction
      await prisma.$transaction(async (tx) => {
        for (const member of evaluatorMembers) {
          await tx.evaluation.upsert({
            where: {
              reportId_evaluatorId: {
                reportId: report.id,
                evaluatorId: member.userId,
              },
            },
            create: {
              reportId: report.id,
              evaluatorId: member.userId,
              status: "PENDING",
            },
            update: {},
          });
        }

        await tx.report.update({
          where: { id: report.id },
          data: { status: "UNDER_COLLEGIUM_REVIEW" },
        });
      });

      results.push({
        reportId: report.id,
        scientistName: report.scientist.name,
        collegiumName: matchedCollegium.name,
        evaluatorsAssigned: evaluatorMembers.length,
        status: "assigned",
      });
    }

    const assigned = results.filter((r) => r.status === "assigned").length;
    const skipped = results.filter((r) => r.status === "skipped").length;

    return NextResponse.json({
      message: `Auto-assignment complete: ${assigned} assigned, ${skipped} skipped`,
      assigned,
      skipped,
      details: results,
    });
  } catch (error) {
    console.error("Error in auto-assign:", error);
    return NextResponse.json(
      { error: "Failed to auto-assign reports to collegiums" },
      { status: 500 }
    );
  }
}
