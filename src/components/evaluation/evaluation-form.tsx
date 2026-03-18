"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface EvaluationFormProps {
  evaluationId: string;
  isCompleted: boolean;
  defaultValues: {
    rdScore: number | null;
    publicationsScore: number | null;
    financialScore: number | null;
    fieldWorkScore: number | null;
    policyScore: number | null;
    hrdScore: number | null;
    awardsScore: number | null;
    personalityScore: number | null;
    logicalThinkingScore: number | null;
    leadershipScore: number | null;
    communicationScore: number | null;
    crisisHandlingScore: number | null;
    comments: string | null;
  };
}

const SECTION_SCORES = [
  { key: "rdScore", label: "R&D Activities" },
  { key: "publicationsScore", label: "Publications" },
  { key: "financialScore", label: "Financial" },
  { key: "fieldWorkScore", label: "Field Work" },
  { key: "policyScore", label: "Policy" },
  { key: "hrdScore", label: "HRD" },
  { key: "awardsScore", label: "Awards" },
] as const;

const BEHAVIORAL_SCORES = [
  { key: "personalityScore", label: "Personality" },
  { key: "logicalThinkingScore", label: "Logical Thinking" },
  { key: "leadershipScore", label: "Leadership" },
  { key: "communicationScore", label: "Communication" },
  { key: "crisisHandlingScore", label: "Crisis Handling" },
] as const;

type ScoreKey =
  | (typeof SECTION_SCORES)[number]["key"]
  | (typeof BEHAVIORAL_SCORES)[number]["key"];

function getScoreColor(score: number | null): string {
  if (score === null || score === undefined) return "";
  if (score < 0.7) return "text-red-600";
  if (score < 0.9) return "text-yellow-600";
  return "text-green-600";
}

export function EvaluationForm({
  evaluationId,
  isCompleted,
  defaultValues,
}: EvaluationFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [scores, setScores] = useState<Record<ScoreKey, number | null>>({
    rdScore: defaultValues.rdScore,
    publicationsScore: defaultValues.publicationsScore,
    financialScore: defaultValues.financialScore,
    fieldWorkScore: defaultValues.fieldWorkScore,
    policyScore: defaultValues.policyScore,
    hrdScore: defaultValues.hrdScore,
    awardsScore: defaultValues.awardsScore,
    personalityScore: defaultValues.personalityScore,
    logicalThinkingScore: defaultValues.logicalThinkingScore,
    leadershipScore: defaultValues.leadershipScore,
    communicationScore: defaultValues.communicationScore,
    crisisHandlingScore: defaultValues.crisisHandlingScore,
  });
  const [comments, setComments] = useState(defaultValues.comments || "");

  const overallScore = useMemo(() => {
    const sectionValues = SECTION_SCORES.map((s) => scores[s.key]).filter(
      (v): v is number => v !== null && v !== undefined
    );
    if (sectionValues.length === 0) return null;
    const sum = sectionValues.reduce((a, b) => a + b, 0);
    return Math.round((sum / sectionValues.length) * 100) / 100;
  }, [scores]);

  function handleScoreChange(key: ScoreKey, value: string) {
    if (value === "") {
      setScores((prev) => ({ ...prev, [key]: null }));
      return;
    }
    const num = parseFloat(value);
    if (!isNaN(num)) {
      const clamped = Math.min(1.1, Math.max(0.5, num));
      setScores((prev) => ({ ...prev, [key]: clamped }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Validate all section scores are filled
    const missingSections = SECTION_SCORES.filter(
      (s) => scores[s.key] === null || scores[s.key] === undefined
    );
    if (missingSections.length > 0) {
      toast.error(
        `Please fill in all section scores: ${missingSections.map((s) => s.label).join(", ")}`
      );
      return;
    }

    const missingBehavioral = BEHAVIORAL_SCORES.filter(
      (s) => scores[s.key] === null || scores[s.key] === undefined
    );
    if (missingBehavioral.length > 0) {
      toast.error(
        `Please fill in all behavioral scores: ${missingBehavioral.map((s) => s.label).join(", ")}`
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/evaluations/${evaluationId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...scores,
          comments: comments || null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to submit evaluation");
      }

      toast.success("Evaluation submitted successfully");
      router.push("/evaluate");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to submit evaluation"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Section-wise Scores</CardTitle>
          <p className="text-sm text-muted-foreground">
            Score range: 0.5 to 1.1 (step 0.05)
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {SECTION_SCORES.map(({ key, label }) => (
            <div key={key} className="grid grid-cols-2 items-center gap-4">
              <Label htmlFor={key}>{label}</Label>
              <Input
                id={key}
                type="number"
                min={0.5}
                max={1.1}
                step={0.05}
                value={scores[key] ?? ""}
                onChange={(e) => handleScoreChange(key, e.target.value)}
                disabled={isCompleted}
                className={getScoreColor(scores[key])}
                placeholder="0.5 - 1.1"
              />
            </div>
          ))}

          {overallScore !== null && (
            <div className="grid grid-cols-2 items-center gap-4 pt-2 border-t">
              <Label className="font-semibold">Overall Score</Label>
              <span
                className={`text-lg font-bold ${getScoreColor(overallScore)}`}
              >
                {overallScore}
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Behavioral Scores</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {BEHAVIORAL_SCORES.map(({ key, label }) => (
            <div key={key} className="grid grid-cols-2 items-center gap-4">
              <Label htmlFor={key}>{label}</Label>
              <Input
                id={key}
                type="number"
                min={0.5}
                max={1.1}
                step={0.05}
                value={scores[key] ?? ""}
                onChange={(e) => handleScoreChange(key, e.target.value)}
                disabled={isCompleted}
                className={getScoreColor(scores[key])}
                placeholder="0.5 - 1.1"
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Comments</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            disabled={isCompleted}
            placeholder="Enter your evaluation comments..."
            rows={5}
          />
        </CardContent>
      </Card>

      {!isCompleted && (
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit Evaluation"}
        </Button>
      )}
    </form>
  );
}
