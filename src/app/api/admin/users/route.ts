import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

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

    const users = await prisma.user.findMany({
      include: {
        roles: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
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

    const { roles: sessionRoles } = session.user;
    if (!sessionRoles.includes("ADMINISTRATOR")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { employeeId, name, email, password, designation, division, roles,
      level, highestQualification, dateOfJoining, dateOfBirth, category, group } =
      body;

    if (!employeeId || !name || !email || !password || !roles?.length) {
      return NextResponse.json(
        { error: "employeeId, name, email, password, and roles are required" },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { employeeId }],
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email or employee ID already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        employeeId,
        name,
        email,
        passwordHash,
        designation: designation || null,
        division: division || null,
        level: level ? parseInt(level) : null,
        highestQualification: highestQualification || null,
        dateOfJoining: dateOfJoining ? new Date(dateOfJoining) : null,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        category: category || null,
        group: group || null,
        roles: {
          create: roles.map((roleName: string) => ({ name: roleName })),
        },
      },
      include: {
        roles: true,
      },
    });

    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    console.error("Error creating user:", error);
    return NextResponse.json(
      { error: "Failed to create user" },
      { status: 500 }
    );
  }
}
