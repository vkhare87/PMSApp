import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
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
import { calculateCollegiumAverage } from "@/lib/scoring";

export default async function CommitteePage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const { roles } = session.user;
  if (!roles.includes("EMPOWERED_COMMITTEE")) {
    redirect("/dashboard");
  }

  const reports = await prisma.report.findMany({
    where: {
      OR: [
        { status: "EMPOWERED_COMMITTEE_REVIEW" },
        { committeeDecision: { isNot: null } },
      ],
    },
    include: {
      cycle: true,
      scientist: { select: { name: true, division: true } },
      evaluations: { select: { overallScore: true } },
      chairmanReview: true,
      committeeDecision: true,
    },
    orderBy: { updatedAt: "desc" },
  });

  const reportsWithAverage = reports.map((report) => ({
    ...report,
    collegiumAverage: calculateCollegiumAverage(report.evaluations),
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">
        Empowered Committee Review
      </h1>

      <Card>
        <CardHeader>
          <CardTitle>Reports for Decision</CardTitle>
        </CardHeader>
        <CardContent>
          {reportsWithAverage.length === 0 ? (
            <p className="text-muted-foreground">
              No reports pending committee review.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Scientist Name</TableHead>
                  <TableHead>Division</TableHead>
                  <TableHead>Collegium Average</TableHead>
                  <TableHead>Chairman Range</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reportsWithAverage.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell className="font-medium">
                      {report.scientist.name}
                    </TableCell>
                    <TableCell>{report.scientist.division || "-"}</TableCell>
                    <TableCell>
                      {report.collegiumAverage !== null
                        ? report.collegiumAverage.toFixed(2)
                        : "-"}
                    </TableCell>
                    <TableCell>
                      {report.chairmanReview
                        ? `${report.chairmanReview.recommendedMin}-${report.chairmanReview.recommendedMax}`
                        : "-"}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={report.status} />
                    </TableCell>
                    <TableCell>
                      <Link href={`/committee/${report.id}`}>
                        <Button variant="outline" size="sm">
                          {report.status === "EMPOWERED_COMMITTEE_REVIEW"
                            ? "Review"
                            : "View"}
                        </Button>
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
