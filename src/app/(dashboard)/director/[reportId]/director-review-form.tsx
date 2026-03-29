"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export function DirectorReviewForm({ reportId }: { reportId: string }) {
  const router = useRouter();
  const [comments, setComments] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wordCount = comments.trim()
    ? comments.trim().split(/\s+/).length
    : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/reports/${reportId}/director-review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comments }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Failed to submit review");
        return;
      }
      router.refresh();
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Provide the committee evaluation report for this Scientist G work report.
        Comments will be recorded and the report will be marked as Finalized.
        There is no numerical score assigned to Scientist G reports.
      </p>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="comments">Committee Evaluation Report</Label>
          <span className={`text-xs ${wordCount > 100 ? "text-destructive" : "text-muted-foreground"}`}>
            {wordCount} / 100 words
          </span>
        </div>
        <Textarea
          id="comments"
          placeholder="Summarize the committee's evaluation of the scientist's performance (approx. 100 words)..."
          value={comments}
          onChange={(e) => setComments(e.target.value)}
          rows={6}
          className="resize-none"
        />
      </div>

      {error && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="flex gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit Review & Finalize"}
        </Button>
      </div>
    </form>
  );
}
