import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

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

    const reports = await prisma.report.findMany({
      where: { status: "UNDER_COLLEGIUM_REVIEW" },
      include: {
        scientist: { select: { id: true, name: true, division: true } },
        cycle: { select: { name: true } },
        evaluations: {
          include: {
            evaluator: { select: { name: true } },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json(reports);
  } catch (error) {
    console.error("Error fetching assigned reports:", error);
    return NextResponse.json(
      { error: "Failed to fetch assigned reports" },
      { status: 500 }
    );
  }
}
