"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

interface Scientist {
  id: string;
  name: string;
  division: string | null;
}

interface SubmittedReport {
  id: string;
  scientistId: string;
  submittedAt: string | null;
  scientist: Scientist;
  cycle: { name: string };
}

interface CollegiumMember {
  id: string;
  name: string;
  designation: string | null;
  division: string | null;
}

interface AssignedReport {
  id: string;
  scientist: Scientist;
  cycle: { name: string };
  evaluations: {
    id: string;
    status: string;
    evaluator: { name: string };
  }[];
}

export default function AdminAssignmentsPage() {
  const [submittedReports, setSubmittedReports] = useState<SubmittedReport[]>(
    []
  );
  const [assignedReports, setAssignedReports] = useState<AssignedReport[]>([]);
  const [collegiumMembers, setCollegiumMembers] = useState<CollegiumMember[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<SubmittedReport | null>(
    null
  );
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [reportsRes, usersRes] = await Promise.all([
        fetch("/api/admin/assignments"),
        fetch("/api/admin/users"),
      ]);

      if (reportsRes.ok) {
        const reports = await reportsRes.json();
        setSubmittedReports(reports);
      }

      if (usersRes.ok) {
        const users = await usersRes.json();
        const members = users.filter((u: any) =>
          u.roles.some((r: any) => r.name === "COLLEGIUM_MEMBER")
        );
        setCollegiumMembers(members);
      }

      // Fetch already assigned reports
      const assignedRes = await fetch("/api/admin/assignments/assigned");
      if (assignedRes.ok) {
        const assigned = await assignedRes.json();
        setAssignedReports(assigned);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAssignClick = (report: SubmittedReport) => {
    setSelectedReport(report);
    setDialogOpen(true);
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Collegium Assignments
        </h1>
        <p className="text-muted-foreground">
          Assign collegium members to evaluate submitted reports
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            Reports Awaiting Assignment ({submittedReports.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground">Loading reports...</p>
          ) : submittedReports.length === 0 ? (
            <p className="text-muted-foreground">
              No submitted reports awaiting collegium assignment.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Scientist Name</TableHead>
                  <TableHead>Division</TableHead>
                  <TableHead>Cycle</TableHead>
                  <TableHead>Submitted Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {submittedReports.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell className="font-medium">
                      {report.scientist.name}
                    </TableCell>
                    <TableCell>
                      {report.scientist.division || "-"}
                    </TableCell>
                    <TableCell>{report.cycle.name}</TableCell>
                    <TableCell>{formatDate(report.submittedAt)}</TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        onClick={() => handleAssignClick(report)}
                      >
                        Assign
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {assignedReports.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>
              Under Collegium Review ({assignedReports.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Scientist Name</TableHead>
                  <TableHead>Division</TableHead>
                  <TableHead>Cycle</TableHead>
                  <TableHead>Assigned Evaluators</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assignedReports.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell className="font-medium">
                      {report.scientist.name}
                    </TableCell>
                    <TableCell>
                      {report.scientist.division || "-"}
                    </TableCell>
                    <TableCell>{report.cycle.name}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {report.evaluations.map((ev) => (
                          <Badge
                            key={ev.id}
                            variant={
                              ev.status === "COMPLETED"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {ev.evaluator.name} ({ev.status})
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              Assign Collegium Members
              {selectedReport && (
                <span className="block text-sm font-normal text-muted-foreground mt-1">
                  Report by {selectedReport.scientist.name} &mdash;{" "}
                  {selectedReport.cycle.name}
                </span>
              )}
            </DialogTitle>
          </DialogHeader>
          {selectedReport && (
            <AssignmentForm
              reportId={selectedReport.id}
              scientistId={selectedReport.scientistId}
              collegiumMembers={collegiumMembers}
              onSuccess={() => {
                setDialogOpen(false);
                setSelectedReport(null);
                fetchData();
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AssignmentForm({
  reportId,
  scientistId,
  collegiumMembers,
  onSuccess,
}: {
  reportId: string;
  scientistId: string;
  collegiumMembers: CollegiumMember[];
  onSuccess: () => void;
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filter out the scientist themselves from the list of potential evaluators
  const availableMembers = collegiumMembers.filter(
    (m) => m.id !== scientistId
  );

  const handleToggle = (memberId: string) => {
    setSelectedIds((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (selectedIds.length === 0) {
      setError("Please select at least one collegium member.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId,
          evaluatorIds: selectedIds,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to assign collegium members");
        return;
      }

      onSuccess();
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="space-y-2">
        <Label>Select Collegium Members</Label>
        {availableMembers.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No collegium members available.
          </p>
        ) : (
          <div className="max-h-60 space-y-2 overflow-y-auto">
            {availableMembers.map((member) => (
              <label
                key={member.id}
                className="flex items-center gap-3 rounded-md border p-3 cursor-pointer hover:bg-muted/50"
              >
                <input
                  type="checkbox"
                  checked={selectedIds.includes(member.id)}
                  onChange={() => handleToggle(member.id)}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <div>
                  <span className="text-sm font-medium">{member.name}</span>
                  {(member.designation || member.division) && (
                    <span className="block text-xs text-muted-foreground">
                      {[member.designation, member.division]
                        .filter(Boolean)
                        .join(" - ")}
                    </span>
                  )}
                </div>
              </label>
            ))}
          </div>
        )}
      </div>

      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
        <Button type="submit" disabled={submitting || availableMembers.length === 0}>
          {submitting ? "Assigning..." : `Assign (${selectedIds.length})`}
        </Button>
      </DialogFooter>
    </form>
  );
}
