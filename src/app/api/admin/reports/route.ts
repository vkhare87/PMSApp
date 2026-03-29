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
    const status = searchParams.get("status");
    const division = searchParams.get("division");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    if (cycleId) {
      where.cycleId = cycleId;
    }
    if (status) {
      where.status = status;
    }
    if (division) {
      where.scientist = {
        division: {
          contains: division,
          mode: "insensitive",
        },
      };
    }

    const reports = await prisma.report.findMany({
      where,
      include: {
        scientist: {
          select: {
            id: true,
            name: true,
            employeeId: true,
            division: true,
            designation: true,
          },
        },
        cycle: {
          select: {
            id: true,
            name: true,
          },
        },
        evaluations: {
          select: {
            id: true,
            overallScore: true,
            status: true,
          },
        },
        chairmanReview: {
          select: {
            id: true,
            collegiumAverage: true,
            recommendedMin: true,
            recommendedMax: true,
          },
        },
        committeeDecision: {
          select: {
            id: true,
            decision: true,
            finalScore: true,
          },
        },
      },
      orderBy: [
        { cycle: { name: "desc" } },
        { submittedAt: "desc" },
      ],
    });

    return NextResponse.json(reports);
  } catch (error) {
    console.error("Error fetching reports:", error);
    return NextResponse.json(
      { error: "Failed to fetch reports" },
      { status: 500 }
    );
  }
}
