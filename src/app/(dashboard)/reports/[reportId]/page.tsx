import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDate } from "@/lib/utils";
import { DownloadPdfButton } from "@/components/reports/download-pdf-button";

export default async function ViewReportPage({
  params,
}: {
  params: Promise<{ reportId: string }>;
}) {
  const { reportId } = await params;

  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const userId = (session.user as any).id;

  const report = await prisma.report.findUnique({
    where: { id: reportId },
    include: {
      cycle: true,
      scientist: true,
      sections: true,
    },
  });

  if (!report) {
    notFound();
  }

  const sectionData: Record<string, any> = {};
  for (const section of report.sections) {
    sectionData[section.sectionKey] = section.data ?? {};
  }

  const isOwner = report.scientistId === userId;
  const isDraft = report.status === "DRAFT";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Performance Report
          </h1>
          <p className="text-muted-foreground">
            {report.cycle.name}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <StatusBadge status={report.status} />
          {!isDraft && <DownloadPdfButton reportId={report.id} />}
          {isOwner && isDraft && (
            <Link href={`/reports/${report.id}/edit`}>
              <Button>Continue Editing</Button>
            </Link>
          )}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Report Details</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Scientist
              </dt>
              <dd className="text-sm">{report.scientist.name}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Employee ID
              </dt>
              <dd className="text-sm">{report.scientist.employeeId}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Designation
              </dt>
              <dd className="text-sm">
                {report.scientist.designation || "-"}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Division
              </dt>
              <dd className="text-sm">
                {report.scientist.division || "-"}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Level
              </dt>
              <dd className="text-sm">
                {report.scientist.level || "-"}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Qualification
              </dt>
              <dd className="text-sm">
                {report.scientist.highestQualification || "-"}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Period
              </dt>
              <dd className="text-sm">
                {formatDate(report.periodFrom)} &ndash;{" "}
                {formatDate(report.periodTo)}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Submitted Date
              </dt>
              <dd className="text-sm">{formatDate(report.submittedAt)}</dd>
            </div>
            {report.selfScore !== null && (
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  Self Score
                </dt>
                <dd className="text-sm">{report.selfScore}</dd>
              </div>
            )}
          </dl>
        </CardContent>
      </Card>

      {Object.entries(sectionData).map(([sectionKey, data]) => (
        <Card key={sectionKey}>
          <CardHeader>
            <CardTitle className="capitalize">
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
                            <div
                              key={i}
                              className="ml-4 border-l-2 border-muted pl-3 mb-2"
                            >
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

      {Object.keys(sectionData).length === 0 && (
        <Card>
          <CardContent className="py-8">
            <p className="text-center text-muted-foreground">
              No sections have been filled in yet.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
