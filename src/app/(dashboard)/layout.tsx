import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import Sidebar from "@/components/layout/sidebar";
import Topbar from "@/components/layout/topbar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const user = {
    name: session.user?.name ?? null,
    roles: (session.user as any)?.roles ?? [],
    designation: (session.user as any)?.designation ?? null,
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar user={user} />
      <Topbar
        userName={user.name}
        designation={user.designation}
      />
      <main className="ml-64 pt-16 p-6 min-h-screen">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
