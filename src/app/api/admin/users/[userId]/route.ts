import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

async function checkAuth() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return { error: "Unauthorized", status: 401, session: null };
  const { roles } = session.user;
  if (!roles.includes("ADMINISTRATOR") && !roles.includes("SUPER_ADMIN")) {
    return { error: "Forbidden", status: 403, session: null };
  }
  return { error: null, status: null, session };
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { error, status, session } = await checkAuth();
    if (error) return NextResponse.json({ error }, { status: status! });

    const { userId } = await params;
    const body = await request.json();
    const { name, email, designation, division, roles, password } = body;

    if (!name || !email || !roles?.length) {
      return NextResponse.json(
        { error: "name, email, and roles are required" },
        { status: 400 }
      );
    }

    // Check for duplicate email on another user
    const conflict = await prisma.user.findFirst({
      where: { email, NOT: { id: userId } },
    });
    if (conflict) {
      return NextResponse.json(
        { error: "Email is already in use by another user" },
        { status: 409 }
      );
    }

    const updateData: Record<string, unknown> = {
      name,
      email,
      designation: designation || null,
      division: division || null,
    };

    if (password) {
      updateData.passwordHash = await bcrypt.hash(password, 12);
    }

    // Replace roles
    await prisma.role.deleteMany({ where: { userId } });

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        ...updateData,
        roles: {
          create: roles.map((roleName: string) => ({ name: roleName })),
        },
      },
      include: { roles: true },
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error("Error updating user:", error);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { error, status, session } = await checkAuth();
    if (error) return NextResponse.json({ error }, { status: status! });

    const { userId } = await params;

    // Prevent self-deletion
    if (session!.user.id === userId) {
      return NextResponse.json(
        { error: "You cannot delete your own account" },
        { status: 400 }
      );
    }

    // Delete roles first, then user
    await prisma.role.deleteMany({ where: { userId } });
    await prisma.user.delete({ where: { id: userId } });

    return NextResponse.json({ message: "User deleted" });
  } catch (error) {
    console.error("Error deleting user:", error);
    return NextResponse.json({ error: "Failed to delete user" }, { status: 500 });
  }
}
