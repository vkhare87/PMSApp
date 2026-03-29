import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { jsPDF } from "jspdf";

const SECTION_LABELS: Record<string, string> = {
  summary: "Summary & Personal Information",
  sectionI1: "Section I.1 - R&D / Managerial Activities",
  sectionI2: "Section I.2 - National Level Programmes",
  sectionI3: "Section I.3 - Major Facilities",
  sectionI4: "Section I.4 - Notable Contributions",
  sectionI5: "Section I.5 - Significance / Impact",
  sectionII1: "Section II.1 - Publications",
  sectionII2: "Section II.2 - Patents",
  sectionII3: "Section II.3 - Financial Contribution",
  sectionII4: "Section II.4 - Technology / Product Development",
  sectionIII: "Section III - Field Work & Contributions",
  sectionIV: "Section IV - Policy & Leadership",
  sectionV: "Section V - AcSIR / HRD",
  sectionVI: "Section VI - Awards & Recognition",
};

const PUBLICATIONS_SUB_LABELS: Record<string, string> = {
  journalPapers: "II.1.1 Papers Published in Journals",
  conferencePapers: "II.1.2 Papers Published in Conference Proceedings",
  bookContributions: "II.1.3 Contribution to Books",
  institutionalPublications: "II.1.4 Institutional Publications",
};

const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const MARGIN_LEFT = 20;
const MARGIN_RIGHT = 20;
const MARGIN_TOP = 20;
const MARGIN_BOTTOM = 20;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_LEFT - MARGIN_RIGHT;

function formatLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase())
    .trim();
}

function formatDateShort(date: Date | string | null | undefined): string {
  if (!date) return "-";
  const d = new Date(date);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

class PdfBuilder {
  private doc: jsPDF;
  private y: number;

  constructor() {
    this.doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    this.y = MARGIN_TOP;
  }

  private checkPageBreak(needed: number) {
    if (this.y + needed > PAGE_HEIGHT - MARGIN_BOTTOM) {
      this.doc.addPage();
      this.y = MARGIN_TOP;
    }
  }

  private addText(
    text: string,
    x: number,
    fontSize: number,
    style: "normal" | "bold" | "italic" = "normal",
    maxWidth?: number
  ) {
    this.doc.setFontSize(fontSize);
    this.doc.setFont("helvetica", style);
    const width = maxWidth || CONTENT_WIDTH - (x - MARGIN_LEFT);
    const lines = this.doc.splitTextToSize(text, width);
    const lineHeight = fontSize * 0.45;

    for (const line of lines) {
      this.checkPageBreak(lineHeight + 2);
      this.doc.text(line, x, this.y);
      this.y += lineHeight;
    }
  }

  addCenteredText(text: string, fontSize: number, style: "normal" | "bold" = "normal") {
    this.doc.setFontSize(fontSize);
    this.doc.setFont("helvetica", style);
    this.checkPageBreak(fontSize * 0.5 + 2);
    this.doc.text(text, PAGE_WIDTH / 2, this.y, { align: "center" });
    this.y += fontSize * 0.45;
  }

  addSectionHeader(text: string) {
    this.y += 4;
    this.checkPageBreak(14);
    this.doc.setFillColor(41, 98, 255);
    this.doc.rect(MARGIN_LEFT, this.y - 5, CONTENT_WIDTH, 8, "F");
    this.doc.setTextColor(255, 255, 255);
    this.doc.setFontSize(11);
    this.doc.setFont("helvetica", "bold");
    this.doc.text(text, MARGIN_LEFT + 3, this.y);
    this.doc.setTextColor(0, 0, 0);
    this.y += 7;
  }

  addKeyValue(label: string, value: string) {
    this.checkPageBreak(8);
    this.addText(label + ":", MARGIN_LEFT, 10, "bold", 55);
    const labelEndY = this.y;
    this.y = labelEndY - 10 * 0.45;
    this.addText(value || "-", MARGIN_LEFT + 58, 10, "normal");
    if (this.y < labelEndY) this.y = labelEndY;
    this.y += 1;
  }

  addSubSectionHeader(text: string) {
    this.y += 3;
    this.checkPageBreak(10);
    this.doc.setFontSize(10);
    this.doc.setFont("helvetica", "bold");
    this.doc.setTextColor(41, 98, 255);
    this.doc.text(text, MARGIN_LEFT, this.y);
    this.doc.setTextColor(0, 0, 0);
    this.y += 6;
  }

  addLine() {
    this.checkPageBreak(4);
    this.doc.setDrawColor(200, 200, 200);
    this.doc.line(MARGIN_LEFT, this.y, PAGE_WIDTH - MARGIN_RIGHT, this.y);
    this.y += 3;
  }

  addSpace(mm: number) {
    this.y += mm;
  }

  addSectionData(data: Record<string, unknown>) {
    for (const [key, value] of Object.entries(data)) {
      const label = formatLabel(key);

      if (Array.isArray(value)) {
        this.addText(label + ":", MARGIN_LEFT, 10, "bold");
        this.y += 1;
        for (let i = 0; i < value.length; i++) {
          const item = value[i];
          this.checkPageBreak(8);
          if (typeof item === "object" && item !== null) {
            this.addText(`Entry ${i + 1}:`, MARGIN_LEFT + 4, 9, "italic");
            this.y += 1;
            for (const [k, v] of Object.entries(item as Record<string, unknown>)) {
              this.addKeyValueIndented(formatLabel(k), String(v ?? "-"), MARGIN_LEFT + 8);
            }
            this.y += 2;
          } else {
            this.addText(`- ${String(item)}`, MARGIN_LEFT + 4, 9);
          }
        }
        this.y += 2;
      } else if (typeof value === "object" && value !== null) {
        this.addText(label + ":", MARGIN_LEFT, 10, "bold");
        this.y += 1;
        for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
          this.addKeyValueIndented(formatLabel(k), String(v ?? "-"), MARGIN_LEFT + 4);
        }
        this.y += 2;
      } else {
        this.addKeyValue(label, String(value ?? "-"));
      }
    }
  }

  private addKeyValueIndented(label: string, value: string, indent: number) {
    this.checkPageBreak(8);
    this.addText(label + ":", indent, 9, "bold", 45);
    const labelEndY = this.y;
    this.y = labelEndY - 9 * 0.45;
    this.addText(value, indent + 48, 9, "normal");
    if (this.y < labelEndY) this.y = labelEndY;
    this.y += 1;
  }

  addEvaluationSummary(
    evaluations: Array<{
      evaluator: { name: string };
      overallScore: number | null;
      rdScore: number | null;
      publicationsScore: number | null;
      financialScore: number | null;
      fieldWorkScore: number | null;
      policyScore: number | null;
      hrdScore: number | null;
      awardsScore: number | null;
      comments: string | null;
    }>,
    chairmanReview: {
      collegiumAverage: number | null;
      recommendedMin: number | null;
      recommendedMax: number | null;
      comments: string | null;
    } | null,
    committeeDecision: {
      decision: string;
      finalScore: number;
      justification: string;
    } | null
  ) {
    this.doc.addPage();
    this.y = MARGIN_TOP;

    this.addCenteredText("Evaluation Summary", 16, "bold");
    this.addSpace(6);

    // Collegium evaluations
    this.addSectionHeader("Collegium Evaluations");
    this.addSpace(2);

    for (const ev of evaluations) {
      this.addText(`Evaluator: ${ev.evaluator.name}`, MARGIN_LEFT, 10, "bold");
      this.y += 1;
      const scores = [
        ["R&D Score", ev.rdScore],
        ["Publications", ev.publicationsScore],
        ["Financial", ev.financialScore],
        ["Field Work", ev.fieldWorkScore],
        ["Policy", ev.policyScore],
        ["HRD", ev.hrdScore],
        ["Awards", ev.awardsScore],
        ["Overall", ev.overallScore],
      ] as const;

      for (const [label, score] of scores) {
        if (score !== null && score !== undefined) {
          this.addKeyValueIndented(label, String(score), MARGIN_LEFT + 4);
        }
      }
      if (ev.comments) {
        this.addKeyValueIndented("Comments", ev.comments, MARGIN_LEFT + 4);
      }
      this.addLine();
    }

    // Chairman review
    if (chairmanReview) {
      this.addSpace(3);
      this.addSectionHeader("Chairman Review");
      this.addSpace(2);
      if (chairmanReview.collegiumAverage !== null) {
        this.addKeyValue("Collegium Average", String(chairmanReview.collegiumAverage));
      }
      if (chairmanReview.recommendedMin !== null && chairmanReview.recommendedMax !== null) {
        this.addKeyValue(
          "Recommended Range",
          `${chairmanReview.recommendedMin} - ${chairmanReview.recommendedMax}`
        );
      }
      if (chairmanReview.comments) {
        this.addText("Comments:", MARGIN_LEFT, 10, "bold");
        this.y += 1;
        this.addText(chairmanReview.comments, MARGIN_LEFT + 4, 9);
      }
    }

    // Committee decision
    if (committeeDecision) {
      this.addSpace(3);
      this.addSectionHeader("Empowered Committee Decision");
      this.addSpace(2);
      this.addKeyValue("Decision", committeeDecision.decision);
      this.addKeyValue("Final Score", String(committeeDecision.finalScore));
      this.addText("Justification:", MARGIN_LEFT, 10, "bold");
      this.y += 1;
      this.addText(committeeDecision.justification, MARGIN_LEFT + 4, 9);
    }
  }

  output(): ArrayBuffer {
    return this.doc.output("arraybuffer");
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ reportId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { reportId } = await params;
    const { id: userId, roles } = session.user as any;

    const report = await prisma.report.findUnique({
      where: { id: reportId },
      include: {
        cycle: true,
        scientist: true,
        sections: true,
        evaluations: {
          include: { evaluator: { select: { name: true } } },
        },
        chairmanReview: true,
        committeeDecision: true,
      },
    });

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    // Authorization check
    const isOwner = report.scientistId === userId;
    const allowedRoles = [
      "ADMINISTRATOR",
      "SUPER_ADMIN",
      "COLLEGIUM_CHAIRMAN",
      "EMPOWERED_COMMITTEE",
    ];
    const hasRole = (roles as string[]).some((r: string) => allowedRoles.includes(r));

    if (!isOwner && !hasRole) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Build PDF
    const pdf = new PdfBuilder();

    // Page 1 header
    pdf.addCenteredText("CSIR-AMPRI, Bhopal", 16, "bold");
    pdf.addSpace(2);
    pdf.addCenteredText("Performance Monitoring System - Work Report", 13, "bold");
    pdf.addSpace(2);
    pdf.addCenteredText(`Cycle: ${report.cycle.name}`, 11, "normal");
    pdf.addSpace(8);

    // Scientist info
    pdf.addSectionHeader("Scientist Information");
    pdf.addSpace(2);

    const scientist = report.scientist;
    pdf.addKeyValue("Name", scientist.name);
    pdf.addKeyValue("Employee ID", scientist.employeeId);
    pdf.addKeyValue("Designation", scientist.designation || "-");
    pdf.addKeyValue("Division", scientist.division || "-");
    pdf.addKeyValue("Core Area", scientist.coreArea || "-");
    pdf.addKeyValue("Expertise", scientist.expertise || "-");
    pdf.addKeyValue("Level", scientist.level ? String(scientist.level) : "-");
    pdf.addKeyValue("Qualification", scientist.highestQualification || "-");
    pdf.addKeyValue(
      "Assessment Period",
      `${formatDateShort(report.periodFrom)} to ${formatDateShort(report.periodTo)}`
    );
    if (report.selfScore !== null) {
      pdf.addKeyValue("Self-Assessment Score", String(report.selfScore));
    }

    // Sections
    const sectionOrder = [
      "summary",
      "sectionI1",
      "sectionI2",
      "sectionI3",
      "sectionI4",
      "sectionI5",
      "sectionII1",
      "sectionII2",
      "sectionII3",
      "sectionII4",
      "sectionIII",
      "sectionIV",
      "sectionV",
      "sectionVI",
    ];

    const sectionMap: Record<string, any> = {};
    for (const section of report.sections) {
      sectionMap[section.sectionKey] = section.data;
    }

    for (const key of sectionOrder) {
      const data = sectionMap[key];
      if (!data || (typeof data === "object" && Object.keys(data).length === 0)) {
        continue;
      }
      pdf.addSpace(2);
      pdf.addSectionHeader(SECTION_LABELS[key] || key);
      pdf.addSpace(2);

      // Special rendering for sectionII1 (Publications with 4 sub-sections)
      if (key === "sectionII1" && typeof data === "object" && data !== null) {
        const pubData = data as Record<string, unknown>;
        const subKeys = ["journalPapers", "conferencePapers", "bookContributions", "institutionalPublications"];
        for (const subKey of subKeys) {
          const subData = pubData[subKey];
          if (!subData || (Array.isArray(subData) && (subData as unknown[]).length === 0)) continue;
          pdf.addSubSectionHeader(PUBLICATIONS_SUB_LABELS[subKey] || subKey);
          pdf.addSectionData({ [subKey]: subData });
          pdf.addSpace(2);
        }
      } else if (typeof data === "object" && data !== null && !Array.isArray(data)) {
        pdf.addSectionData(data as Record<string, unknown>);
      } else {
        pdf.addKeyValue("Content", String(data));
      }
    }

    // Evaluation summary for finalized reports
    if (report.status === "FINALIZED" && report.evaluations.length > 0) {
      pdf.addEvaluationSummary(
        report.evaluations as any,
        report.chairmanReview,
        report.committeeDecision
      );
    }

    const pdfBuffer = pdf.output();
    const scientistName = scientist.name.replace(/[^a-zA-Z0-9]/g, "_");
    const fileName = `PMS_Report_${scientistName}_${report.cycle.name.replace(/[^a-zA-Z0-9]/g, "_")}.pdf`;

    return new Response(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
      },
    });
  } catch (error) {
    console.error("Error generating PDF:", error);
    return NextResponse.json(
      { error: "Failed to generate PDF report" },
      { status: 500 }
    );
  }
}
