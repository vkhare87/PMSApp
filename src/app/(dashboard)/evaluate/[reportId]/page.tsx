import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { EvaluationForm } from "@/components/evaluation/evaluation-form";

export default async function EvaluateReportPage({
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
      scientist: {
        select: {
          name: true,
          employeeId: true,
          designation: true,
          division: true,
          level: true,
          highestQualification: true,
        },
      },
      cycle: { select: { name: true } },
      sections: true,
    },
  });

  if (!report) {
    notFound();
  }

  const evaluation = await prisma.evaluation.findFirst({
    where: {
      reportId,
      evaluatorId: userId,
    },
  });

  if (!evaluation) {
    notFound();
  }

  // Section data is native JSON from PostgreSQL
  const sectionData: Record<string, any> = {};
  for (const section of report.sections) {
    sectionData[section.sectionKey] = section.data ?? {};
  }

  const isCompleted = evaluation.status === "COMPLETED";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Evaluate Report
          </h1>
          <p className="text-muted-foreground">
            {report.scientist.name} &mdash; {report.cycle.name}
          </p>
        </div>
        <StatusBadge status={evaluation.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Scientist's Report (read-only, scrollable) */}
        <div className="space-y-4 lg:max-h-[calc(100vh-12rem)] lg:overflow-y-auto lg:pr-4">
          <Card>
            <CardHeader>
              <CardTitle>Scientist Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 gap-3">
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">
                    Name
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
              </dl>
            </CardContent>
          </Card>

          {Object.entries(sectionData).map(([sectionKey, data]) => (
            <Card key={sectionKey}>
              <CardHeader>
                <CardTitle className="capitalize text-base">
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
                  No sections available in this report.
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right: Evaluation Form */}
        <div className="lg:max-h-[calc(100vh-12rem)] lg:overflow-y-auto lg:pr-4">
          <EvaluationForm
            evaluationId={evaluation.id}
            isCompleted={isCompleted}
            defaultValues={{
              rdScore: evaluation.rdScore,
              publicationsScore: evaluation.publicationsScore,
              financialScore: evaluation.financialScore,
              fieldWorkScore: evaluation.fieldWorkScore,
              policyScore: evaluation.policyScore,
              hrdScore: evaluation.hrdScore,
              awardsScore: evaluation.awardsScore,
              personalityScore: evaluation.personalityScore,
              logicalThinkingScore: evaluation.logicalThinkingScore,
              leadershipScore: evaluation.leadershipScore,
              communicationScore: evaluation.communicationScore,
              crisisHandlingScore: evaluation.crisisHandlingScore,
              comments: evaluation.comments,
            }}
          />
        </div>
      </div>
    </div>
  );
}
