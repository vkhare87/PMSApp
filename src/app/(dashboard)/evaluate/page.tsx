export const dynamic = "force-dynamic";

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

export default async function EvaluatePage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const userId = (session.user as any).id;

  const evaluations = await prisma.evaluation.findMany({
    where: { evaluatorId: userId },
    include: {
      report: {
        include: {
          scientist: { select: { name: true, division: true } },
          cycle: { select: { name: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const pending = evaluations.filter((e) => e.status === "PENDING");
  const completed = evaluations.filter((e) => e.status === "COMPLETED");

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">My Evaluations</h1>

      <Card>
        <CardHeader>
          <CardTitle>Pending Evaluations</CardTitle>
        </CardHeader>
        <CardContent>
          {pending.length === 0 ? (
            <p className="text-muted-foreground">
              No pending evaluations at this time.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Scientist Name</TableHead>
                  <TableHead>Division</TableHead>
                  <TableHead>Cycle</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pending.map((evaluation) => (
                  <TableRow key={evaluation.id}>
                    <TableCell className="font-medium">
                      {evaluation.report.scientist.name}
                    </TableCell>
                    <TableCell>
                      {evaluation.report.scientist.division || "-"}
                    </TableCell>
                    <TableCell>{evaluation.report.cycle.name}</TableCell>
                    <TableCell>
                      <StatusBadge status={evaluation.status} />
                    </TableCell>
                    <TableCell>
                      <Link href={`/evaluate/${evaluation.reportId}`}>
                        <Button size="sm">Evaluate</Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Completed Evaluations</CardTitle>
        </CardHeader>
        <CardContent>
          {completed.length === 0 ? (
            <p className="text-muted-foreground">
              No completed evaluations yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Scientist Name</TableHead>
                  <TableHead>Division</TableHead>
                  <TableHead>Cycle</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {completed.map((evaluation) => (
                  <TableRow key={evaluation.id}>
                    <TableCell className="font-medium">
                      {evaluation.report.scientist.name}
                    </TableCell>
                    <TableCell>
                      {evaluation.report.scientist.division || "-"}
                    </TableCell>
                    <TableCell>{evaluation.report.cycle.name}</TableCell>
                    <TableCell>
                      <StatusBadge status={evaluation.status} />
                    </TableCell>
                    <TableCell>
                      <Link href={`/evaluate/${evaluation.reportId}`}>
                        <Button variant="outline" size="sm">
                          View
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
