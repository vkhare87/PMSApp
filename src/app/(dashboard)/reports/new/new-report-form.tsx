"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Cycle {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
}

export function NewReportForm({ cycles }: { cycles: Cycle[] }) {
  const router = useRouter();
  const [cycleId, setCycleId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    if (!cycleId) {
      setError("Please select an appraisal cycle.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cycleId }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create report");
      }

      const data = await res.json();
      router.push(`/reports/${data.id}/edit`);
    } catch (err: any) {
      setError(err.message);
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>Select Appraisal Cycle</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {cycles.length === 0 ? (
          <p className="text-muted-foreground">
            No open appraisal cycles available. Please contact your
            administrator.
          </p>
        ) : (
          <>
            <Select value={cycleId} onValueChange={(val) => setCycleId(val || "")}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choose a cycle..." />
              </SelectTrigger>
              <SelectContent>
                {cycles.map((cycle) => (
                  <SelectItem key={cycle.id} value={cycle.id}>
                    {cycle.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}

            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || !cycleId}
            >
              {isSubmitting ? "Creating..." : "Create Report"}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
