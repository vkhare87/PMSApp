import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/shared/status-badge";
import { calculateCollegiumAverage, getScoreCategory } from "@/lib/scoring";
import { ChairmanReviewForm } from "@/components/chairman/chairman-review-form";

function getScoreColor(score: number): string {
  if (score >= 1.0) return "text-green-700";
  if (score >= 0.8) return "text-blue-700";
  if (score >= 0.7) return "text-yellow-700";
  return "text-red-700";
}

export default async function ChairmanReviewPage({
  params,
}: {
  params: Promise<{ reportId: string }>;
}) {
  const { reportId } = await params;

  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login");
  }

  const { roles } = session.user;
  if (!roles.includes("COLLEGIUM_CHAIRMAN")) {
    redirect("/dashboard");
  }

  const report = await prisma.report.findUnique({
    where: { id: reportId },
    include: {
      cycle: true,
      scientist: { select: { name: true, division: true, designation: true, level: true } },
      evaluations: {
        include: {
          evaluator: { select: { name: true } },
        },
      },
      chairmanReview: true,
    },
  });

  if (!report) {
    notFound();
  }

  const collegiumAverage = calculateCollegiumAverage(report.evaluations);
  const isReviewable = report.status === "CHAIRMAN_REVIEW";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Chairman Review</h1>
        <StatusBadge status={report.status} />
      </div>

      {/* Report Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Report Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Scientist
              </dt>
              <dd className="text-sm">{report.scientist.name}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Designation
              </dt>
              <dd className="text-sm">{report.scientist.designation || "-"}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Division / Level
              </dt>
              <dd className="text-sm">{report.scientist.division || "-"} / L{report.scientist.level || "-"}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Assessment Cycle
              </dt>
              <dd className="text-sm">{report.cycle.name}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      {/* Collegium Evaluations */}
      <Card>
        <CardHeader>
          <CardTitle>Collegium Evaluations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {report.evaluations.length === 0 ? (
            <p className="text-muted-foreground">No evaluations submitted.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Evaluator</TableHead>
                  <TableHead>Overall Score</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Comments</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {report.evaluations.map((evaluation) => (
                  <TableRow key={evaluation.id}>
                    <TableCell className="font-medium">
                      {evaluation.evaluator.name}
                    </TableCell>
                    <TableCell>
                      {evaluation.overallScore !== null
                        ? evaluation.overallScore.toFixed(2)
                        : "-"}
                    </TableCell>
                    <TableCell>
                      {evaluation.overallScore !== null ? (
                        <Badge variant="outline">
                          {getScoreCategory(evaluation.overallScore)}
                        </Badge>
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {evaluation.comments || "-"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {/* Collegium Average */}
          {collegiumAverage !== null && (
            <div className="rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">
                  Collegium Average Score
                </span>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-2xl font-bold ${getScoreColor(collegiumAverage)}`}
                  >
                    {collegiumAverage.toFixed(2)}
                  </span>
                  <Badge variant="outline">
                    {getScoreCategory(collegiumAverage)}
                  </Badge>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Chairman Review Form or Read-only View */}
      {isReviewable ? (
        <ChairmanReviewForm
          reportId={reportId}
          existingReview={report.chairmanReview}
        />
      ) : (
        report.chairmanReview && (
          <Card>
            <CardHeader>
              <CardTitle>Chairman Review (Submitted)</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">
                    Recommended Minimum
                  </dt>
                  <dd className="text-sm">
                    {report.chairmanReview.recommendedMin}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">
                    Recommended Maximum
                  </dt>
                  <dd className="text-sm">
                    {report.chairmanReview.recommendedMax}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">
                    Collegium Average
                  </dt>
                  <dd className="text-sm">
                    {report.chairmanReview.collegiumAverage}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-sm font-medium text-muted-foreground">
                    Comments
                  </dt>
                  <dd className="text-sm whitespace-pre-wrap">
                    {report.chairmanReview.comments || "-"}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        )
      )}
    </div>
  );
}
