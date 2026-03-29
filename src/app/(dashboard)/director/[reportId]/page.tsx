import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDate } from "@/lib/utils";
import { DirectorReviewForm } from "./director-review-form";

export default async function DirectorReviewPage({
  params,
}: {
  params: Promise<{ reportId: string }>;
}) {
  const { reportId } = await params;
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

  const report = await prisma.report.findUnique({
    where: { id: reportId },
    include: {
      cycle: true,
      scientist: true,
      sections: true,
      directorReview: { include: { director: { select: { name: true } } } },
    },
  });

  if (!report || report.reportType !== "SCIENTIST_G") notFound();

  const sectionData: Record<string, any> = {};
  for (const section of report.sections) {
    sectionData[section.sectionKey] = section.data ?? {};
  }

  const isFinalized = report.status === "FINALIZED";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Director Review</h1>
          <p className="text-muted-foreground">{report.cycle.name}</p>
        </div>
        <StatusBadge status={report.status} />
      </div>

      {/* Scientist Info */}
      <Card>
        <CardHeader>
          <CardTitle>Scientist Information</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {[
              ["Name", report.scientist.name],
              ["Employee ID", report.scientist.employeeId],
              ["Designation", report.scientist.designation || "-"],
              ["Division", report.scientist.division || "-"],
              ["Qualification", report.scientist.highestQualification || "-"],
              ["Assessment Period",
                `${formatDate(report.periodFrom)} – ${formatDate(report.periodTo)}`],
              ["Submitted", formatDate(report.submittedAt)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
                <dd className="text-sm mt-0.5">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      {/* Report Sections (read-only) */}
      {Object.entries(sectionData).map(([sectionKey, data]) => (
        <Card key={sectionKey}>
          <CardHeader>
            <CardTitle className="text-base capitalize">
              {sectionKey.replace(/_/g, " ")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {typeof data === "object" && data !== null ? (
              <dl className="space-y-3">
                {Object.entries(data).map(([key, value]) => (
                  <div key={key}>
                    <dt className="text-sm font-medium text-muted-foreground capitalize">
                      {key.replace(/_/g, " ")}
                    </dt>
                    <dd className="text-sm mt-1 whitespace-pre-wrap">
                      {Array.isArray(value)
                        ? (value as any[]).map((item, i) => (
                            <div key={i} className="ml-4 border-l-2 border-muted pl-3 mb-2">
                              {typeof item === "object"
                                ? Object.entries(item).map(([k, v]) => (
                                    <div key={k}>
                                      <span className="font-medium capitalize">
                                        {k.replace(/_/g, " ")}:
                                      </span>{" "}
                                      {String(v)}
                                    </div>
                                  ))
                                : String(item)}
                            </div>
                          ))
                        : String(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-sm whitespace-pre-wrap">{String(data)}</p>
            )}
          </CardContent>
        </Card>
      ))}

      {/* Director Review Form / Result */}
      <Card>
        <CardHeader>
          <CardTitle>
            {isFinalized ? "Director / Committee Review Comments" : "Submit Review Comments"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isFinalized && report.directorReview ? (
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Reviewed by</p>
                <p className="text-sm">{report.directorReview.director.name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Date</p>
                <p className="text-sm">{formatDate(report.directorReview.reviewedAt)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Committee Evaluation Report
                </p>
                <p className="text-sm mt-1 whitespace-pre-wrap rounded-md border bg-muted/30 p-3">
                  {report.directorReview.comments || "No comments recorded."}
                </p>
              </div>
            </div>
          ) : (
            <DirectorReviewForm reportId={reportId} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
