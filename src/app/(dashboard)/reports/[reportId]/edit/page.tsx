import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { ReportWizard } from "@/components/report/report-wizard";

export default async function EditReportPage({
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

  // Verify user is the scientist who owns the report
  if (report.scientistId !== userId) {
    redirect("/reports");
  }

  // Verify report is in DRAFT status
  if (report.status !== "DRAFT") {
    redirect(`/reports/${reportId}`);
  }

  // Convert sections array to Record<string, any>
  const initialSections: Record<string, any> = {};
  for (const section of report.sections) {
    try {
      initialSections[section.sectionKey] = JSON.parse(section.data);
    } catch {
      initialSections[section.sectionKey] = {};
    }
  }

  const initialReport = {
    id: report.id,
    cycleId: report.cycleId,
    cycleName: report.cycle.name,
    periodFrom: report.periodFrom?.toISOString() ?? null,
    periodTo: report.periodTo?.toISOString() ?? null,
    status: report.status,
    scientistName: report.scientist.name,
    employeeId: report.scientist.employeeId,
    designation: report.scientist.designation,
    division: report.scientist.division,
  };

  return (
    <ReportWizard
      reportId={reportId}
      initialSections={initialSections}
      initialReport={initialReport}
    />
  );
}
