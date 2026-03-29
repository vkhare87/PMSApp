import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDate } from "@/lib/utils";

export default async function DirectorReviewListPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const { roles } = session.user as any;
  if (
    !roles.includes("EMPOWERED_COMMITTEE") &&
    !roles.includes("ADMINISTRATOR") &&
    !roles.includes("SUPER_ADMIN")
  ) {
    redirect("/dashboard");
  }

  const reports = await prisma.report.findMany({
    where: {
      reportType: "SCIENTIST_G",
      status: { in: ["UNDER_DIRECTOR_REVIEW", "FINALIZED"] },
    },
    include: {
      cycle: { select: { name: true } },
      scientist: {
        select: { name: true, employeeId: true, designation: true, division: true },
      },
      directorReview: { select: { reviewedAt: true } },
    },
    orderBy: { submittedAt: "desc" },
  });

  const pending = reports.filter((r) => r.status === "UNDER_DIRECTOR_REVIEW");
  const reviewed = reports.filter((r) => r.status === "FINALIZED");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Director Review</h1>
        <p className="text-muted-foreground">
          Work reports from Scientist G / Chief Scientist / OS / DS awaiting Director review
        </p>
      </div>

      {/* Pending Review */}
      <Card>
        <CardHeader>
          <CardTitle>Pending Review ({pending.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {pending.length === 0 ? (
            <p className="text-muted-foreground text-sm">No reports pending review.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Scientist</TableHead>
                  <TableHead>Employee ID</TableHead>
                  <TableHead>Designation</TableHead>
                  <TableHead>Division</TableHead>
                  <TableHead>Cycle</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pending.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell className="font-medium">{report.scientist.name}</TableCell>
                    <TableCell>{report.scientist.employeeId}</TableCell>
                    <TableCell>{report.scientist.designation || "-"}</TableCell>
                    <TableCell>{report.scientist.division || "-"}</TableCell>
                    <TableCell>{report.cycle.name}</TableCell>
                    <TableCell>{formatDate(report.submittedAt)}</TableCell>
                    <TableCell>
                      <Link href={`/director/${report.id}`}>
                        <Button size="sm">Review</Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Reviewed */}
      <Card>
        <CardHeader>
          <CardTitle>Reviewed Reports ({reviewed.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {reviewed.length === 0 ? (
            <p className="text-muted-foreground text-sm">No reviewed reports yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Scientist</TableHead>
                  <TableHead>Employee ID</TableHead>
                  <TableHead>Designation</TableHead>
                  <TableHead>Cycle</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Reviewed On</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reviewed.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell className="font-medium">{report.scientist.name}</TableCell>
                    <TableCell>{report.scientist.employeeId}</TableCell>
                    <TableCell>{report.scientist.designation || "-"}</TableCell>
                    <TableCell>{report.cycle.name}</TableCell>
                    <TableCell>
                      <StatusBadge status={report.status} />
                    </TableCell>
                    <TableCell>
                      {formatDate(report.directorReview?.reviewedAt)}
                    </TableCell>
                    <TableCell>
                      <Link href={`/director/${report.id}`}>
                        <Button variant="outline" size="sm">View</Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
