import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ reportId: string; sectionKey: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { reportId, sectionKey } = await params;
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
    const { data } = body;

    if (data === undefined) {
      return NextResponse.json(
        { error: "data is required" },
        { status: 400 }
      );
    }

    const section = await prisma.reportSection.upsert({
      where: {
        reportId_sectionKey: {
          reportId,
          sectionKey,
        },
      },
      update: {
        data,
      },
      create: {
        reportId,
        sectionKey,
        data,
      },
    });

    return NextResponse.json(section);
  } catch (error) {
    console.error("Error saving report section:", error);
    return NextResponse.json(
      { error: "Failed to save report section" },
      { status: 500 }
    );
  }
}
