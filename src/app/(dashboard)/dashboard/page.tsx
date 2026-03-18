import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { roles: true },
  });

  if (!user) {
    redirect("/login");
  }

  const roleNames = user.roles.map((r) => r.name);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, {user.name}</p>
      </div>

      {roleNames.includes("SCIENTIST") && (
        <ScientistDashboard userId={user.id} />
      )}
      {roleNames.includes("COLLEGIUM_MEMBER") && (
        <CollegiumMemberDashboard userId={user.id} />
      )}
      {roleNames.includes("COLLEGIUM_CHAIRMAN") && (
        <CollegiumChairmanDashboard />
      )}
      {roleNames.includes("EMPOWERED_COMMITTEE") && (
        <EmpoweredCommitteeDashboard />
      )}
      {roleNames.includes("ADMINISTRATOR") && <AdministratorDashboard />}
    </div>
  );
}

async function ScientistDashboard({ userId }: { userId: string }) {
  const reports = await prisma.report.findMany({
    where: { scientistId: userId },
    include: { cycle: true },
    orderBy: { updatedAt: "desc" },
    take: 10,
  });

  const statusCounts = reports.reduce<Record<string, number>>((acc, report) => {
    acc[report.status] = (acc[report.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">My Reports</h2>
        <Link href="/reports/new">
          <Button>Create New Report</Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {Object.entries(statusCounts).map(([status, count]) => (
          <Card key={status}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                <StatusBadge status={status} />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{count}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Reports</CardTitle>
        </CardHeader>
        <CardContent>
          {reports.length === 0 ? (
            <p className="text-muted-foreground">
              No reports yet. Create your first report to get started.
            </p>
          ) : (
            <div className="space-y-4">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div>
                    <Link
                      href={`/reports/${report.id}`}
                      className="font-medium hover:underline"
                    >
                      Assessment {report.cycle.name}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      Updated {report.updatedAt.toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={report.status} />
                    {report.status === "DRAFT" && (
                      <Link href={`/reports/${report.id}/edit`}>
                        <Button variant="outline" size="sm">Edit</Button>
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Next Steps</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Create a new performance report, fill in all required sections of the
            work report, and submit it for collegium review when ready.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

async function CollegiumMemberDashboard({ userId }: { userId: string }) {
  const evaluations = await prisma.evaluation.findMany({
    where: { evaluatorId: userId },
    include: {
      report: {
        include: { scientist: true, cycle: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const pendingEvaluations = evaluations.filter(
    (e) => e.status === "PENDING" || e.status === "IN_PROGRESS"
  );

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Collegium Evaluations</h2>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Evaluations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingEvaluations.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Total Assigned
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{evaluations.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Assigned Evaluations</CardTitle>
        </CardHeader>
        <CardContent>
          {evaluations.length === 0 ? (
            <p className="text-muted-foreground">
              No evaluations assigned yet.
            </p>
          ) : (
            <div className="space-y-4">
              {evaluations.map((evaluation) => (
                <div
                  key={evaluation.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div>
                    <p className="font-medium">{evaluation.report.scientist.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {evaluation.report.cycle.name} - {evaluation.status}
                    </p>
                  </div>
                  <Link href={`/evaluate/${evaluation.reportId}`}>
                    <Button variant={evaluation.status === "COMPLETED" ? "outline" : "default"} size="sm">
                      {evaluation.status === "COMPLETED" ? "View" : "Evaluate"}
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Next Steps</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Review assigned scientist reports, provide scores across all sections,
            and submit your evaluations.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

async function CollegiumChairmanDashboard() {
  const pendingReports = await prisma.report.count({
    where: { status: "CHAIRMAN_REVIEW" },
  });

  const reportsForReview = await prisma.report.findMany({
    where: { status: "CHAIRMAN_REVIEW" },
    include: { scientist: true, cycle: true },
    orderBy: { updatedAt: "desc" },
    take: 10,
  });

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Chairman Review</h2>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">
            Pending Chairman Review
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{pendingReports}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Reports Pending Review</CardTitle>
        </CardHeader>
        <CardContent>
          {reportsForReview.length === 0 ? (
            <p className="text-muted-foreground">
              No reports pending your review.
            </p>
          ) : (
            <div className="space-y-4">
              {reportsForReview.map((report) => (
                <div
                  key={report.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div>
                    <p className="font-medium">{report.scientist.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {report.cycle.name} - {report.scientist.division}
                    </p>
                  </div>
                  <Link href={`/chairman/${report.id}`}>
                    <Button size="sm">Review</Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Next Steps</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Review collegium evaluation summaries, assign recommended score ranges,
            and forward reports to the Empowered Committee.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

async function EmpoweredCommitteeDashboard() {
  const pendingReports = await prisma.report.count({
    where: { status: "EMPOWERED_COMMITTEE_REVIEW" },
  });

  const reportsForReview = await prisma.report.findMany({
    where: { status: "EMPOWERED_COMMITTEE_REVIEW" },
    include: { scientist: true, cycle: true },
    orderBy: { updatedAt: "desc" },
    take: 10,
  });

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Empowered Committee</h2>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">
            Pending Committee Review
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{pendingReports}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Reports Pending Review</CardTitle>
        </CardHeader>
        <CardContent>
          {reportsForReview.length === 0 ? (
            <p className="text-muted-foreground">
              No reports pending committee review.
            </p>
          ) : (
            <div className="space-y-4">
              {reportsForReview.map((report) => (
                <div
                  key={report.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div>
                    <p className="font-medium">{report.scientist.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {report.cycle.name} - {report.scientist.division}
                    </p>
                  </div>
                  <Link href={`/committee/${report.id}`}>
                    <Button size="sm">Review</Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Next Steps</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Review reports forwarded by the Chairman, make final decisions
            (concur, upgrade, or downgrade), and finalize the performance scores.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

async function AdministratorDashboard() {
  const [totalUsers, activeCycles, totalReports] = await Promise.all([
    prisma.user.count(),
    prisma.appraisalCycle.count({ where: { status: "OPEN" } }),
    prisma.report.count(),
  ]);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Administration</h2>

      <div className="grid gap-4 md:grid-cols-3">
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
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Link href="/admin/users">
          <Card className="cursor-pointer hover:bg-muted/50 transition-colors">
            <CardContent className="pt-6">
              <p className="font-medium">Manage Users</p>
              <p className="text-sm text-muted-foreground">Add and manage user accounts and roles</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/cycles">
          <Card className="cursor-pointer hover:bg-muted/50 transition-colors">
            <CardContent className="pt-6">
              <p className="font-medium">Manage Cycles</p>
              <p className="text-sm text-muted-foreground">Create and manage appraisal cycles</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/assignments">
          <Card className="cursor-pointer hover:bg-muted/50 transition-colors">
            <CardContent className="pt-6">
              <p className="font-medium">Assign Collegium</p>
              <p className="text-sm text-muted-foreground">Assign collegium members to reports</p>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
