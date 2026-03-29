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

    const { id: userId, roles } = session.user;
    if (!roles.includes("SCIENTIST")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { reportId } = await request.json();

    if (!reportId || typeof reportId !== "string") {
      return NextResponse.json(
        { error: "reportId is required" },
        { status: 400 }
      );
    }

    // Find the score intimation for this report
    const intimation = await prisma.scoreIntimation.findUnique({
      where: { reportId },
    });

    if (!intimation) {
      return NextResponse.json(
        { error: "Score intimation not found for this report" },
        { status: 404 }
      );
    }

    // Validate that the scientist is the owner of this report
    if (intimation.scientistId !== userId) {
      return NextResponse.json(
        { error: "You can only acknowledge your own score intimation" },
        { status: 403 }
      );
    }

    if (intimation.acknowledged) {
      return NextResponse.json(
        { error: "Score already acknowledged" },
        { status: 400 }
      );
    }

    const updated = await prisma.scoreIntimation.update({
      where: { reportId },
      data: {
        acknowledged: true,
        acknowledgedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      acknowledgedAt: updated.acknowledgedAt,
    });
  } catch (error) {
    console.error("Error acknowledging score:", error);
    return NextResponse.json(
      { error: "Failed to acknowledge score" },
      { status: 500 }
    );
  }
}
