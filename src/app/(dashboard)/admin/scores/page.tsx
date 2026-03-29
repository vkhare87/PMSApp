"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Cycle {
  id: string;
  name: string;
}

interface ScoreReport {
  reportId: string;
  scientist: {
    id: string;
    name: string;
    employeeId: string;
    designation: string | null;
    division: string | null;
  };
  evaluations: {
    evaluatorName: string;
    overallScore: number | null;
  }[];
  collegiumAverage: number | null;
  chairmanReview: {
    recommendedMin: number | null;
    recommendedMax: number | null;
  } | null;
  committeeDecision: {
    decision: string;
    finalScore: number;
  } | null;
  scoreIntimation: {
    id: string;
    intimatedAt: string;
    acknowledged: boolean;
    acknowledgedAt: string | null;
  } | null;
}

interface ScoreOverview {
  cycle: { id: string; name: string };
  summary: {
    totalFinalized: number;
    intimated: number;
    acknowledged: number;
  };
  reports: ScoreReport[];
}

export default function AdminScoresPage() {
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [selectedCycleId, setSelectedCycleId] = useState<string>("");
  const [data, setData] = useState<ScoreOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [intimating, setIntimating] = useState<string | null>(null); // reportId or "all"
  const [error, setError] = useState<string | null>(null);

  // Fetch available cycles
  useEffect(() => {
    const fetchCycles = async () => {
      try {
        const res = await fetch("/api/admin/cycles");
        if (res.ok) {
          const cyclesData = await res.json();
          const mapped = cyclesData.map((c: { id: string; name: string }) => ({
            id: c.id,
            name: c.name,
          }));
          setCycles(mapped);
          if (mapped.length > 0) {
            setSelectedCycleId(mapped[0].id);
          }
        }
      } catch {
        setError("Failed to load cycles");
      }
    };
    fetchCycles();
  }, []);

  const fetchScores = useCallback(async () => {
    if (!selectedCycleId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/scores?cycleId=${selectedCycleId}`
      );
      if (res.ok) {
        const result = await res.json();
        setData(result);
      } else {
        const err = await res.json();
        setError(err.error || "Failed to fetch scores");
      }
    } catch {
      setError("Failed to fetch scores");
    } finally {
      setLoading(false);
    }
  }, [selectedCycleId]);

  useEffect(() => {
    fetchScores();
  }, [fetchScores]);

  const handleIntimate = async (reportIds: string[]) => {
    const key = reportIds.length === 1 ? reportIds[0] : "all";
    setIntimating(key);
    setError(null);
    try {
      const res = await fetch("/api/admin/scores/intimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportIds }),
      });
      if (res.ok) {
        // Refresh data after intimation
        await fetchScores();
      } else {
        const err = await res.json();
        setError(err.error || "Failed to intimate scores");
      }
    } catch {
      setError("Failed to intimate scores");
    } finally {
      setIntimating(null);
    }
  };

  const handleIntimateAll = () => {
    if (!data) return;
    const unintimatedIds = data.reports
      .filter((r) => r.scoreIntimation === null && r.committeeDecision !== null)
      .map((r) => r.reportId);
    if (unintimatedIds.length === 0) return;
    handleIntimate(unintimatedIds);
  };

  const getIntimationStatus = (
    report: ScoreReport
  ): "acknowledged" | "intimated" | "pending" => {
    if (report.scoreIntimation?.acknowledged) return "acknowledged";
    if (report.scoreIntimation) return "intimated";
    return "pending";
  };

  const getStatusBadge = (status: "acknowledged" | "intimated" | "pending") => {
    switch (status) {
      case "acknowledged":
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
            Acknowledged
          </Badge>
        );
      case "intimated":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
            Pending Ack
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-gray-100 text-gray-600 hover:bg-gray-100">
            Not Intimated
          </Badge>
        );
    }
  };

  const getRowClassName = (status: "acknowledged" | "intimated" | "pending") => {
    switch (status) {
      case "acknowledged":
        return "bg-green-50/50";
      case "intimated":
        return "bg-yellow-50/50";
      case "pending":
        return "";
    }
  };

  const formatScore = (score: number | null | undefined) => {
    if (score === null || score === undefined) return "-";
    return score.toFixed(2);
  };

  const unintimatedCount = data
    ? data.reports.filter(
        (r) => r.scoreIntimation === null && r.committeeDecision !== null
      ).length
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Score Overview</h1>
          <p className="text-muted-foreground">
            View finalized scores and manage score intimation
          </p>
        </div>
        {unintimatedCount > 0 && (
          <Button
            onClick={handleIntimateAll}
            disabled={intimating !== null}
          >
            {intimating === "all"
              ? "Intimating..."
              : `Intimate All (${unintimatedCount})`}
          </Button>
        )}
      </div>

      {/* Cycle Selector */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <label
              htmlFor="cycleSelect"
              className="text-sm font-medium whitespace-nowrap"
            >
              Appraisal Cycle:
            </label>
            <select
              id="cycleSelect"
              className="flex h-10 w-full max-w-xs rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={selectedCycleId}
              onChange={(e) => setSelectedCycleId(e.target.value)}
            >
              {cycles.map((cycle) => (
                <option key={cycle.id} value={cycle.id}>
                  {cycle.name}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Summary Stats */}
      {data && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                Total Finalized
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {data.summary.totalFinalized}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Intimated</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.summary.intimated}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                Acknowledged
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {data.summary.acknowledged}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Score Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            Finalized Reports
            {data ? ` (${data.reports.length})` : ""}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground">Loading scores...</p>
          ) : !data || data.reports.length === 0 ? (
            <p className="text-muted-foreground">
              No finalized reports found for this cycle.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Scientist</TableHead>
                    <TableHead>Employee ID</TableHead>
                    <TableHead>Designation</TableHead>
                    <TableHead className="text-center">
                      Collegium Avg
                    </TableHead>
                    <TableHead className="text-center">
                      Chairman Range
                    </TableHead>
                    <TableHead className="text-center">
                      Committee Decision
                    </TableHead>
                    <TableHead className="text-center">Final Score</TableHead>
                    <TableHead className="text-center">
                      Intimation Status
                    </TableHead>
                    <TableHead className="text-center">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.reports.map((report) => {
                    const status = getIntimationStatus(report);
                    return (
                      <TableRow
                        key={report.reportId}
                        className={getRowClassName(status)}
                      >
                        <TableCell className="font-medium">
                          {report.scientist.name}
                        </TableCell>
                        <TableCell>{report.scientist.employeeId}</TableCell>
                        <TableCell>
                          {report.scientist.designation || "-"}
                        </TableCell>
                        <TableCell className="text-center">
                          {formatScore(report.collegiumAverage)}
                        </TableCell>
                        <TableCell className="text-center">
                          {report.chairmanReview
                            ? `${formatScore(report.chairmanReview.recommendedMin)} - ${formatScore(report.chairmanReview.recommendedMax)}`
                            : "-"}
                        </TableCell>
                        <TableCell className="text-center">
                          {report.committeeDecision ? (
                            <Badge variant="outline">
                              {report.committeeDecision.decision}
                            </Badge>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell className="text-center font-semibold">
                          {formatScore(
                            report.committeeDecision?.finalScore
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          {getStatusBadge(status)}
                        </TableCell>
                        <TableCell className="text-center">
                          {status === "pending" &&
                          report.committeeDecision !== null ? (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={intimating !== null}
                              onClick={() =>
                                handleIntimate([report.reportId])
                              }
                            >
                              {intimating === report.reportId
                                ? "..."
                                : "Intimate"}
                            </Button>
                          ) : status === "acknowledged" ? (
                            <span className="text-xs text-green-600">
                              Done
                            </span>
                          ) : status === "intimated" ? (
                            <span className="text-xs text-yellow-600">
                              Awaiting
                            </span>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
