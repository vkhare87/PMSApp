import { getServerSession } from "next-auth";
import { authOptions } from "./auth-options";

export async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return { error: "Unauthorized", status: 401 } as const;

  const { roles } = session.user;
  const isAdmin = roles.includes("ADMINISTRATOR") || roles.includes("SUPER_ADMIN");
  if (!isAdmin) return { error: "Forbidden", status: 403 } as const;

  return { session, isSuperAdmin: roles.includes("SUPER_ADMIN") } as const;
}

export async function requireSuperAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return { error: "Unauthorized", status: 401 } as const;

  const { roles } = session.user;
  if (!roles.includes("SUPER_ADMIN")) return { error: "Forbidden", status: 403 } as const;

  return { session } as const;
}
