"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface CommitteeDecisionFormProps {
  reportId: string;
  existingDecision?: {
    decision: string;
    finalScore: number;
    justification: string;
  } | null;
}

export function CommitteeDecisionForm({
  reportId,
  existingDecision,
}: CommitteeDecisionFormProps) {
  const router = useRouter();
  const [decision, setDecision] = useState<string>(
    existingDecision?.decision || ""
  );
  const [finalScore, setFinalScore] = useState<string>(
    existingDecision?.finalScore?.toString() || ""
  );
  const [justification, setJustification] = useState(
    existingDecision?.justification || ""
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setWarning(null);

    if (!decision) {
      setError("Please select a decision.");
      return;
    }

    const scoreVal = parseFloat(finalScore);
    if (isNaN(scoreVal) || scoreVal < 0.5 || scoreVal > 1.1) {
      setError("Final score must be a number between 0.5 and 1.1.");
      return;
    }

    if (!justification.trim() || justification.trim().length < 50) {
      setError("Justification is required and must be at least 50 characters.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/committee/${reportId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision,
          finalScore: scoreVal,
          justification: justification.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to submit decision.");
        return;
      }

      if (data.warning) {
        setWarning(data.warning);
      }

      router.push("/committee");
      router.refresh();
    } catch {
      setError("An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const decisionOptions = [
    { value: "CONCUR", label: "Concur" },
    { value: "UPGRADE", label: "Upgrade" },
    { value: "DOWNGRADE", label: "Downgrade" },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Committee Decision</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-3">
            <Label>Decision</Label>
            <div className="flex gap-6">
              {decisionOptions.map((opt) => (
                <label key={opt.value} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="decision"
                    value={opt.value}
                    checked={decision === opt.value}
                    onChange={(e) => setDecision(e.target.value)}
                    className="h-4 w-4"
                  />
                  <span className="text-sm font-medium">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="finalScore">Final Score</Label>
            <Input
              id="finalScore"
              type="number"
              min="0.5"
              max="1.1"
              step="0.01"
              value={finalScore}
              onChange={(e) => setFinalScore(e.target.value)}
              placeholder="0.5 - 1.1"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="justification">
              Justification{" "}
              <span className="text-muted-foreground font-normal">
                (minimum 50 characters)
              </span>
            </Label>
            <Textarea
              id="justification"
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
              placeholder="Provide detailed justification for the decision..."
              rows={5}
              required
            />
            <p className="text-xs text-muted-foreground">
              {justification.trim().length}/50 characters
            </p>
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          {warning && (
            <p className="text-sm text-yellow-600">{warning}</p>
          )}

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Submit Decision"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
