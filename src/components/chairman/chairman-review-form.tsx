"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface ChairmanReviewFormProps {
  reportId: string;
  existingReview?: {
    recommendedMin: number | null;
    recommendedMax: number | null;
    comments: string | null;
  } | null;
}

export function ChairmanReviewForm({
  reportId,
  existingReview,
}: ChairmanReviewFormProps) {
  const router = useRouter();
  const [recommendedMin, setRecommendedMin] = useState<string>(
    existingReview?.recommendedMin?.toString() || ""
  );
  const [recommendedMax, setRecommendedMax] = useState<string>(
    existingReview?.recommendedMax?.toString() || ""
  );
  const [comments, setComments] = useState(existingReview?.comments || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const minVal = parseFloat(recommendedMin);
    const maxVal = parseFloat(recommendedMax);

    if (isNaN(minVal) || isNaN(maxVal)) {
      setError("Please enter valid numbers for recommended range.");
      return;
    }

    if (minVal < 0.5 || minVal > 1.1 || maxVal < 0.5 || maxVal > 1.1) {
      setError("Score values must be between 0.5 and 1.1.");
      return;
    }

    if (minVal > maxVal) {
      setError("Minimum must be less than or equal to maximum.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/chairman/${reportId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recommendedMin: minVal,
          recommendedMax: maxVal,
          comments: comments.trim() || null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to submit review.");
        return;
      }

      router.push("/chairman");
      router.refresh();
    } catch {
      setError("An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Chairman Review</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="recommendedMin">Recommended Minimum</Label>
              <Input
                id="recommendedMin"
                type="number"
                min="0.5"
                max="1.1"
                step="0.01"
                value={recommendedMin}
                onChange={(e) => setRecommendedMin(e.target.value)}
                placeholder="0.5 - 1.1"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="recommendedMax">Recommended Maximum</Label>
              <Input
                id="recommendedMax"
                type="number"
                min="0.5"
                max="1.1"
                step="0.01"
                value={recommendedMax}
                onChange={(e) => setRecommendedMax(e.target.value)}
                placeholder="0.5 - 1.1"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="comments">Comments</Label>
            <Textarea
              id="comments"
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Add your comments and observations..."
              rows={4}
            />
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Submit Review"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
