"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Save, Send } from "lucide-react";

import {
  SummaryForm,
  SectionI1Form,
  SectionI2Form,
  SectionI3Form,
  SectionI4Form,
  SectionI5Form,
  SectionII1Form,
  SectionII2Form,
  SectionII3Form,
  SectionII4Form,
  SectionIIIForm,
  SectionIVForm,
  SectionVForm,
  SectionVIForm,
  AppendixAForm,
  ScientistGQuestionnaireForm,
} from "./section-forms";
import { AnnexureUpload } from "./annexure-upload";

const STEPS = [
  { key: "summary", label: "Summary" },
  { key: "rnd", label: "R&D Activities" },
  { key: "publications", label: "Publications & Finance" },
  { key: "fieldwork", label: "Field Work" },
  { key: "policy", label: "Policy & Leadership" },
  { key: "hrd", label: "HRD" },
  { key: "awards", label: "Awards" },
  { key: "annexures", label: "Annexures" },
  { key: "review", label: "Review & Submit" },
];

const SCIENTIST_G_STEPS = [
  { key: "summary", label: "Summary" },
  { key: "rnd", label: "R&D Activities" },
  { key: "publications", label: "Publications & Finance" },
  { key: "fieldwork", label: "Field Work" },
  { key: "policy", label: "Policy & Leadership" },
  { key: "hrd", label: "HRD" },
  { key: "awards", label: "Awards" },
  { key: "questionnaire", label: "Questionnaire" },
  { key: "appendixA", label: "Appendix A" },
  { key: "annexures", label: "Annexures" },
  { key: "review", label: "Review & Submit" },
];

// Map step keys to section keys used in the API
const SECTION_KEYS: Record<string, string[]> = {
  summary: ["summary"],
  rnd: ["sectionI1", "sectionI2", "sectionI3", "sectionI4", "sectionI5"],
  publications: ["sectionII1", "sectionII2", "sectionII3", "sectionII4"],
  fieldwork: ["sectionIII"],
  policy: ["sectionIV"],
  hrd: ["sectionV"],
  awards: ["sectionVI"],
  questionnaire: ["questionnaire"],
  appendixA: ["appendixA"],
  annexures: ["annexures"],
  review: [],
};

interface ReportWizardProps {
  reportId: string;
  initialSections: Record<string, any>;
  initialReport: {
    periodFrom?: string | null;
    periodTo?: string | null;
    selfScore?: number | null;
    status: string;
    [key: string]: any;
  };
  reportType?: string;
}

export function ReportWizard({
  reportId,
  initialSections,
  initialReport,
  reportType,
}: ReportWizardProps) {
  const isScientistG = reportType === "SCIENTIST_G";
  const steps = isScientistG ? SCIENTIST_G_STEPS : STEPS;
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [sectionsData, setSectionsData] = useState<Record<string, any>>({
    summary: {
      periodFrom: initialReport.periodFrom || "",
      periodTo: initialReport.periodTo || "",
      selfScore: initialReport.selfScore || "",
    },
    ...initialSections,
  });

  const updateSection = useCallback(
    (sectionKey: string, data: any) => {
      setSectionsData((prev) => ({ ...prev, [sectionKey]: data }));
    },
    []
  );

  const saveSectionData = async (stepIndex: number) => {
    const stepKey = steps[stepIndex].key;
    const sectionKeys = SECTION_KEYS[stepKey];

    for (const sectionKey of sectionKeys) {
      if (sectionKey === "annexures") continue;
      try {
        const res = await fetch(
          `/api/reports/${reportId}/sections/${sectionKey}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ data: sectionsData[sectionKey] || {} }),
          }
        );
        if (!res.ok) throw new Error("Failed to save section");
      } catch {
        toast.error(`Failed to save ${steps[stepIndex].label}`);
        return false;
      }
    }
    return true;
  };

  const handleSaveDraft = async () => {
    const saved = await saveSectionData(currentStep);
    if (saved) {
      toast.success("Draft saved successfully");
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      saveSectionData(currentStep);
      setCurrentStep(currentStep - 1);
    }
  };

  const handleNext = async () => {
    if (currentStep < steps.length - 1) {
      const saved = await saveSectionData(currentStep);
      if (saved) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const handleSubmit = async () => {
    try {
      const res = await fetch(`/api/reports/${reportId}/submit`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Submission failed");
      toast.success("Report submitted successfully! Redirecting...");
      router.push("/reports");
      router.refresh();
    } catch {
      toast.error("Failed to submit report");
    }
  };

  const renderStepContent = () => {
    switch (steps[currentStep].key) {
      case "summary":
        return (
          <SummaryForm
            data={sectionsData.summary || {}}
            onChange={(data) => updateSection("summary", data)}
            isScientistG={isScientistG}
          />
        );
      case "rnd":
        return (
          <div className="space-y-8">
            <SectionI1Form
              data={sectionsData.sectionI1 || {}}
              onChange={(data) => updateSection("sectionI1", data)}
            />
            <SectionI2Form
              data={sectionsData.sectionI2 || {}}
              onChange={(data) => updateSection("sectionI2", data)}
            />
            <SectionI3Form
              data={sectionsData.sectionI3 || {}}
              onChange={(data) => updateSection("sectionI3", data)}
            />
            <SectionI4Form
              data={sectionsData.sectionI4 || {}}
              onChange={(data) => updateSection("sectionI4", data)}
            />
            <SectionI5Form
              data={sectionsData.sectionI5 || {}}
              onChange={(data) => updateSection("sectionI5", data)}
            />
          </div>
        );
      case "publications":
        return (
          <div className="space-y-8">
            <SectionII1Form
              data={sectionsData.sectionII1 || {}}
              onChange={(data) => updateSection("sectionII1", data)}
            />
            <SectionII2Form
              data={sectionsData.sectionII2 || {}}
              onChange={(data) => updateSection("sectionII2", data)}
            />
            <SectionII3Form
              data={sectionsData.sectionII3 || {}}
              onChange={(data) => updateSection("sectionII3", data)}
            />
            <SectionII4Form
              data={sectionsData.sectionII4 || {}}
              onChange={(data) => updateSection("sectionII4", data)}
            />
          </div>
        );
      case "fieldwork":
        return (
          <SectionIIIForm
            data={sectionsData.sectionIII || {}}
            onChange={(data) => updateSection("sectionIII", data)}
          />
        );
      case "policy":
        return (
          <SectionIVForm
            data={sectionsData.sectionIV || {}}
            onChange={(data) => updateSection("sectionIV", data)}
          />
        );
      case "hrd":
        return (
          <SectionVForm
            data={sectionsData.sectionV || {}}
            onChange={(data) => updateSection("sectionV", data)}
          />
        );
      case "awards":
        return (
          <SectionVIForm
            data={sectionsData.sectionVI || {}}
            onChange={(data) => updateSection("sectionVI", data)}
          />
        );
      case "questionnaire":
        return (
          <ScientistGQuestionnaireForm
            data={sectionsData.questionnaire || {}}
            onChange={(data) => updateSection("questionnaire", data)}
          />
        );
      case "appendixA":
        return (
          <AppendixAForm
            data={sectionsData.appendixA || {}}
            onChange={(data) => updateSection("appendixA", data)}
          />
        );
      case "annexures":
        return (
          <AnnexureUpload
            reportId={reportId}
            annexures={sectionsData.annexures?.files || []}
          />
        );
      case "review":
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Review Your Report</h3>
            <p className="text-muted-foreground">
              Please review all sections before submitting. You can navigate
              back to any section using the step indicators above to make
              changes.
            </p>
            <div className="grid gap-3">
              {steps.slice(0, -1).map((step, index) => (
                <button
                  key={step.key}
                  onClick={() => setCurrentStep(index)}
                  className="flex items-center gap-3 rounded-lg border p-3 text-left hover:bg-accent transition-colors"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-medium">
                    {index + 1}
                  </span>
                  <span>{step.label}</span>
                </button>
              ))}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Step Indicator */}
      <div className="flex items-center justify-between overflow-x-auto pb-2">
        {steps.map((step, index) => (
          <button
            key={step.key}
            onClick={() => {
              saveSectionData(currentStep);
              setCurrentStep(index);
            }}
            className="flex flex-col items-center gap-1 min-w-[80px] group"
          >
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-medium transition-colors ${
                index === currentStep
                  ? "bg-primary text-primary-foreground"
                  : index < currentStep
                  ? "bg-primary/20 text-primary"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {index + 1}
            </div>
            <span
              className={`text-xs text-center leading-tight ${
                index === currentStep
                  ? "font-semibold text-primary"
                  : "text-muted-foreground"
              }`}
            >
              {step.label}
            </span>
          </button>
        ))}
      </div>

      {/* Step Content */}
      <Card>
        <CardContent className="pt-6">{renderStepContent()}</CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentStep === 0}
          className="gap-1"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>

        <Button variant="secondary" onClick={handleSaveDraft} className="gap-1">
          <Save className="h-4 w-4" />
          Save Draft
        </Button>

        {currentStep === steps.length - 1 ? (
          <Button onClick={handleSubmit} className="gap-1">
            <Send className="h-4 w-4" />
            Submit
          </Button>
        ) : (
          <Button onClick={handleNext} className="gap-1">
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
