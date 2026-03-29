import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { unstable_cache } from "next/cache";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, RefreshCw, FileText, Clock, CheckCircle2, Bell } from "lucide-react";

const getAdminStats = unstable_cache(
  async () => {
    return Promise.all([
      prisma.user.count(),
      prisma.appraisalCycle.count({ where: { status: "OPEN" } }),
      prisma.report.count(),
      prisma.report.groupBy({ by: ["status"], _count: { status: true } }),
      prisma.report.count({ where: { status: "FINALIZED" } }),
      prisma.scoreIntimation.count(),
    ]);
  },
  ["admin-stats"],
  { revalidate: 60, tags: ["admin-stats"] }
);

export default async function AdminPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const { roles } = session.user;
  const isAdmin = roles.includes("ADMINISTRATOR") || roles.includes("SUPER_ADMIN");
  if (!isAdmin) {
    redirect("/dashboard");
  }
  const isSuperAdmin = roles.includes("SUPER_ADMIN");

  const [totalUsers, activeCycles, totalReports, reportsByStatus, finalizedCount, intimatedCount] =
    await getAdminStats();

  const statusBreakdown = reportsByStatus.reduce<Record<string, number>>(
    (acc, item) => {
      acc[item.status] = item._count.status;
      return acc;
    },
    {}
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Administration</h1>
        <p className="text-muted-foreground">
          Manage users, cycles, and collegium assignments
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: "Total Users", value: totalUsers, icon: Users, accent: "border-blue-500", iconBg: "bg-blue-50 text-blue-600" },
          { label: "Active Cycles", value: activeCycles, icon: RefreshCw, accent: "border-teal-500", iconBg: "bg-teal-50 text-teal-600" },
          { label: "Total Reports", value: totalReports, icon: FileText, accent: "border-indigo-500", iconBg: "bg-indigo-50 text-indigo-600" },
          { label: "Pending Assignment", value: statusBreakdown["SUBMITTED"] || 0, icon: Clock, accent: "border-amber-500", iconBg: "bg-amber-50 text-amber-600" },
        ].map(({ label, value, icon: Icon, accent, iconBg }) => (
          <Card key={label} className={`shadow-sm hover:shadow-md transition-shadow border-l-4 ${accent}`}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
                <div className={`p-2 rounded-lg ${iconBg}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {Object.keys(statusBreakdown).length > 0 && (
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Reports by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-3">
              {Object.entries(statusBreakdown).map(([status, count]) => {
                const colorMap: Record<string, string> = {
                  DRAFT: "bg-gray-100 text-gray-700",
                  SUBMITTED: "bg-blue-100 text-blue-700",
                  UNDER_COLLEGIUM_REVIEW: "bg-purple-100 text-purple-700",
                  CHAIRMAN_REVIEW: "bg-orange-100 text-orange-700",
                  EMPOWERED_COMMITTEE_REVIEW: "bg-amber-100 text-amber-700",
                  UNDER_DIRECTOR_REVIEW: "bg-teal-100 text-teal-700",
                  FINALIZED: "bg-green-100 text-green-700",
                };
                const chip = colorMap[status] ?? "bg-muted text-muted-foreground";
                return (
                  <div key={status} className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/30 transition-colors">
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${chip}`}>
                      {status.replace(/_/g, " ")}
                    </span>
                    <span className="text-xl font-bold">{count}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <Link href="/admin/users">
                <Button>Manage Users</Button>
              </Link>
              <Link href="/admin/cycles">
                <Button variant="outline">Manage Cycles</Button>
              </Link>
              <Link href="/admin/assignments">
                <Button variant="outline">Assign Collegium</Button>
              </Link>
              <Link href="/admin/reports">
                <Button variant="outline">Report Tracker</Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {isSuperAdmin && (
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Super Admin</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                <Link href="/admin/reminders">
                  <Button variant="outline">Send Reminders</Button>
                </Link>
                <Link href="/admin/scores">
                  <Button variant="outline">Score Overview</Button>
                </Link>
                <Link href="/admin/audit-logs">
                  <Button variant="outline">Audit Logs</Button>
                </Link>
              </div>
              <div className="mt-4 grid gap-2 grid-cols-2">
                <div className="rounded-lg border border-l-4 border-l-green-500 p-3 bg-green-50/40">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle2 className="h-3 w-3 text-green-600" />
                    <span className="text-xs text-muted-foreground">Finalized</span>
                  </div>
                  <div className="text-2xl font-bold">{finalizedCount}</div>
                </div>
                <div className="rounded-lg border border-l-4 border-l-blue-500 p-3 bg-blue-50/40">
                  <div className="flex items-center gap-2 mb-1">
                    <Bell className="h-3 w-3 text-blue-600" />
                    <span className="text-xs text-muted-foreground">Intimated</span>
                  </div>
                  <div className="text-2xl font-bold">{intimatedCount}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
