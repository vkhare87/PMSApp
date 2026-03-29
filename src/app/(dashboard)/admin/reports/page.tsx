"use client";

import { useEffect, useState, useMemo } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { STATUS_COLORS, STATUS_LABELS, REPORT_STATUS } from "@/lib/constants";

interface Cycle {
  id: string;
  name: string;
}

interface ReportRow {
  id: string;
  status: string;
  submittedAt: string | null;
  scientist: {
    id: string;
    name: string;
    employeeId: string;
    division: string | null;
    designation: string | null;
  };
  cycle: {
    id: string;
    name: string;
  };
  evaluations: {
    id: string;
    overallScore: number | null;
    status: string;
  }[];
  chairmanReview: {
    id: string;
    collegiumAverage: number | null;
    recommendedMin: number | null;
    recommendedMax: number | null;
  } | null;
  committeeDecision: {
    id: string;
    decision: string;
    finalScore: number;
  } | null;
}

function getCollegiumScore(evaluations: ReportRow["evaluations"]): string {
  const completed = evaluations.filter(
    (e) => e.status === "COMPLETED" && e.overallScore != null
  );
  if (completed.length === 0) return "-";
  const avg =
    completed.reduce((sum, e) => sum + (e.overallScore ?? 0), 0) /
    completed.length;
  return avg.toFixed(2);
}

function getChairmanRange(
  review: ReportRow["chairmanReview"]
): string {
  if (!review || review.recommendedMin == null || review.recommendedMax == null)
    return "-";
  return `${review.recommendedMin.toFixed(2)} - ${review.recommendedMax.toFixed(2)}`;
}

function getCommitteeDecision(
  decision: ReportRow["committeeDecision"]
): string {
  if (!decision) return "-";
  return decision.decision;
}

function getFinalScore(
  decision: ReportRow["committeeDecision"]
): string {
  if (!decision) return "-";
  return decision.finalScore.toFixed(2);
}

export default function AdminReportsPage() {
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCycleId, setSelectedCycleId] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [divisionSearch, setDivisionSearch] = useState<string>("");

  const fetchCycles = async () => {
    try {
      const res = await fetch("/api/admin/cycles");
      if (res.ok) {
        const data = await res.json();
        setCycles(data);
      }
    } catch (error) {
      console.error("Failed to fetch cycles:", error);
    }
  };

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCycleId) params.set("cycleId", selectedCycleId);
      if (selectedStatus) params.set("status", selectedStatus);
      if (divisionSearch.trim()) params.set("division", divisionSearch.trim());

      const queryString = params.toString();
      const url = `/api/admin/reports${queryString ? `?${queryString}` : ""}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setReports(data);
      }
    } catch (error) {
      console.error("Failed to fetch reports:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCycles();
  }, []);

  useEffect(() => {
    fetchReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCycleId, selectedStatus]);

  const filteredReports = useMemo(() => {
    // Division filtering is done server-side, but also apply client-side
    // for instant feedback while typing
    if (!divisionSearch.trim()) return reports;
    const search = divisionSearch.toLowerCase();
    return reports.filter((r) =>
      r.scientist.division?.toLowerCase().includes(search)
    );
  }, [reports, divisionSearch]);

  const handleSearch = () => {
    fetchReports();
  };

  const handleClearFilters = () => {
    setSelectedCycleId("");
    setSelectedStatus("");
    setDivisionSearch("");
  };

  const statusOptions = Object.entries(REPORT_STATUS).map(([key, value]) => ({
    label: STATUS_LABELS[key] || key,
    value: value,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Report Tracker</h1>
        <p className="text-muted-foreground">
          Track all reports across the evaluation pipeline
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4">
            {/* Cycle Filter */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Cycle</label>
              <Select
                value={selectedCycleId}
                onValueChange={(val) => setSelectedCycleId(val || "")}
              >
                <SelectTrigger className="w-[220px]">
                  <SelectValue placeholder="All Cycles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Cycles</SelectItem>
                  {cycles.map((cycle) => (
                    <SelectItem key={cycle.id} value={cycle.id}>
                      {cycle.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Status Filter */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Status</label>
              <Select
                value={selectedStatus}
                onValueChange={(val) => setSelectedStatus(val || "")}
              >
                <SelectTrigger className="w-[220px]">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Statuses</SelectItem>
                  {statusOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Division Search */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Division</label>
              <div className="flex gap-2">
                <Input
                  placeholder="Search division..."
                  value={divisionSearch}
                  onChange={(e) => setDivisionSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSearch();
                  }}
                  className="w-[200px]"
                />
                <Button variant="outline" size="sm" onClick={handleSearch}>
                  Search
                </Button>
              </div>
            </div>

            <Button variant="ghost" size="sm" onClick={handleClearFilters}>
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Reports Table */}
      <Card>
        <CardHeader>
          <CardTitle>Reports ({filteredReports.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground">Loading reports...</p>
          ) : filteredReports.length === 0 ? (
            <p className="text-muted-foreground">
              No reports found matching the selected filters.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Scientist Name</TableHead>
                    <TableHead>Employee ID</TableHead>
                    <TableHead>Division</TableHead>
                    <TableHead>Cycle</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Submitted Date</TableHead>
                    <TableHead className="text-right">
                      Collegium Score
                    </TableHead>
                    <TableHead className="text-right">
                      Chairman Range
                    </TableHead>
                    <TableHead>Committee Decision</TableHead>
                    <TableHead className="text-right">Final Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReports.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell className="font-medium">
                        {report.scientist.name}
                      </TableCell>
                      <TableCell>{report.scientist.employeeId}</TableCell>
                      <TableCell>{report.scientist.division || "-"}</TableCell>
                      <TableCell>{report.cycle.name}</TableCell>
                      <TableCell>
                        <Badge
                          className={
                            STATUS_COLORS[report.status] ||
                            "bg-gray-100 text-gray-700"
                          }
                        >
                          {STATUS_LABELS[report.status] || report.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {report.submittedAt
                          ? new Date(report.submittedAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }
                            )
                          : "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        {getCollegiumScore(report.evaluations)}
                      </TableCell>
                      <TableCell className="text-right">
                        {getChairmanRange(report.chairmanReview)}
                      </TableCell>
                      <TableCell>
                        {getCommitteeDecision(report.committeeDecision)}
                      </TableCell>
                      <TableCell className="text-right">
                        {getFinalScore(report.committeeDecision)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
