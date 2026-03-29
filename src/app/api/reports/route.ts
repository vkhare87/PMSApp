import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit";
import { isScientistG } from "@/lib/scientist-g";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: userId, roles } = session.user;

    let reports;

    if (roles.includes("ADMINISTRATOR")) {
      reports = await prisma.report.findMany({
        select: {
          id: true,
          status: true,
          periodFrom: true,
          periodTo: true,
          submittedAt: true,
          updatedAt: true,
          cycle: { select: { name: true } },
          scientist: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
      });
    } else if (roles.includes("SCIENTIST")) {
      reports = await prisma.report.findMany({
        where: { scientistId: userId },
        select: {
          id: true,
          status: true,
          periodFrom: true,
          periodTo: true,
          submittedAt: true,
          updatedAt: true,
          cycle: { select: { name: true } },
          scientist: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
      });
    } else {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(reports);
  } catch (error) {
    console.error("Error fetching reports:", error);
    return NextResponse.json(
      { error: "Failed to fetch reports" },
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

    if (!roles.includes("SCIENTIST")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { cycleId } = body;

    if (!cycleId) {
      return NextResponse.json(
        { error: "cycleId is required" },
        { status: 400 }
      );
    }

    const scientist = await prisma.user.findUnique({
      where: { id: userId },
      select: { designation: true },
    });

    const reportType = isScientistG(scientist?.designation) ? "SCIENTIST_G" : "STANDARD";

    const report = await prisma.report.create({
      data: {
        cycleId,
        scientistId: userId,
        status: "DRAFT",
        reportType,
      },
      include: {
        cycle: { select: { name: true } },
        scientist: { select: { name: true } },
      },
    });

    await createAuditLog({
      userId,
      action: "REPORT_CREATED",
      entityType: "Report",
      entityId: report.id,
    });

    return NextResponse.json(report, { status: 201 });
  } catch (error) {
    console.error("Error creating report:", error);
    return NextResponse.json(
      { error: "Failed to create report" },
      { status: 500 }
    );
  }
}
