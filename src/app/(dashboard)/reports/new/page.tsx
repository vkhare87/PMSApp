import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { NewReportForm } from "./new-report-form";

export default async function NewReportPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const cycles = await prisma.appraisalCycle.findMany({
    where: { status: "OPEN" },
    orderBy: { startDate: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Create New Report
        </h1>
        <p className="text-muted-foreground">
          Select an appraisal cycle to create a new performance report.
        </p>
      </div>

      <NewReportForm
        cycles={cycles.map((c) => ({
          id: c.id,
          name: c.name,
          startDate: c.startDate.toISOString(),
          endDate: c.endDate.toISOString(),
        }))}
      />
    </div>
  );
}
