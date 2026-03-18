import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const { roles } = session.user;
  if (!roles.includes("ADMINISTRATOR")) {
    redirect("/dashboard");
  }

  const [totalUsers, activeCycles, totalReports, reportsByStatus] =
    await Promise.all([
      prisma.user.count(),
      prisma.appraisalCycle.count({ where: { status: "OPEN" } }),
      prisma.report.count(),
      prisma.report.groupBy({
        by: ["status"],
        _count: { status: true },
      }),
    ]);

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
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active Cycles</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCycles}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalReports}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Submitted (Pending Assignment)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statusBreakdown["SUBMITTED"] || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      {Object.keys(statusBreakdown).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Reports by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-3">
              {Object.entries(statusBreakdown).map(([status, count]) => (
                <div
                  key={status}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <span className="text-sm font-medium">
                    {status.replace(/_/g, " ")}
                  </span>
                  <span className="text-lg font-bold">{count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Link href="/admin/users">
              <Button>Manage Users</Button>
            </Link>
            <Link href="/admin/cycles">
              <Button variant="outline">Manage Cycles</Button>
            </Link>
            <Link href="/admin/assignments">
              <Button variant="outline">Assign Collegium</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
