"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface Cycle {
  id: string;
  name: string;
  status: string;
}

interface Stats {
  pendingSubmissions: number;
  pendingEvaluations: number;
  pendingChairman: number;
  pendingCommittee: number;
}

interface ReminderHistory {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    employeeId: string;
  };
}

const REMINDER_TYPES = [
  {
    key: "SUBMISSION" as const,
    title: "Submission Reminders",
    description: "Notify scientists with pending or draft reports",
    statKey: "pendingSubmissions" as const,
    label: "pending submissions",
  },
  {
    key: "EVALUATION" as const,
    title: "Evaluation Reminders",
    description: "Notify collegium members with pending evaluations",
    statKey: "pendingEvaluations" as const,
    label: "pending evaluations",
  },
  {
    key: "CHAIRMAN" as const,
    title: "Chairman Review Reminders",
    description: "Notify chairmen about reports awaiting review",
    statKey: "pendingChairman" as const,
    label: "pending chairman reviews",
  },
  {
    key: "COMMITTEE" as const,
    title: "Committee Decision Reminders",
    description: "Notify committee members about pending decisions",
    statKey: "pendingCommittee" as const,
    label: "pending committee decisions",
  },
];

export default function AdminRemindersPage() {
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [selectedCycleId, setSelectedCycleId] = useState<string>("");
  const [stats, setStats] = useState<Stats | null>(null);
  const [history, setHistory] = useState<ReminderHistory[]>([]);
  const [loadingStats, setLoadingStats] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [sendingType, setSendingType] = useState<string | null>(null);

  useEffect(() => {
    fetchCycles();
    fetchHistory();
  }, []);

  useEffect(() => {
    if (selectedCycleId) {
      fetchStats(selectedCycleId);
    }
  }, [selectedCycleId]);

  const fetchCycles = async () => {
    try {
      const res = await fetch("/api/admin/cycles");
      if (res.ok) {
        const data = await res.json();
        setCycles(data);
        if (data.length > 0) {
          setSelectedCycleId(data[0].id);
        }
      }
    } catch {
      toast.error("Failed to fetch cycles");
    }
  };

  const fetchStats = async (cycleId: string) => {
    setLoadingStats(true);
    try {
      const res = await fetch(
        `/api/admin/reminders/stats?cycleId=${cycleId}`
      );
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch {
      toast.error("Failed to fetch reminder stats");
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await fetch("/api/admin/reminders");
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch {
      toast.error("Failed to fetch reminder history");
    } finally {
      setLoadingHistory(false);
    }
  };

  const sendReminder = async (type: string) => {
    if (!selectedCycleId) {
      toast.error("Please select an appraisal cycle first");
      return;
    }

    setSendingType(type);
    try {
      const res = await fetch("/api/admin/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, cycleId: selectedCycleId }),
      });

      const data = await res.json();

      if (res.ok) {
        if (data.sent === 0) {
          toast.info(data.message);
        } else {
          toast.success(data.message);
        }
        fetchStats(selectedCycleId);
        fetchHistory();
      } else {
        toast.error(data.error || "Failed to send reminders");
      }
    } catch {
      toast.error("Failed to send reminders");
    } finally {
      setSendingType(null);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Send Reminders</h1>
        <p className="text-muted-foreground">
          Send reminder notifications to users with pending actions
        </p>
      </div>

      <div className="flex items-center gap-3">
        <label className="text-sm font-medium">Appraisal Cycle:</label>
        <Select value={selectedCycleId} onValueChange={(val) => setSelectedCycleId(val || "")}>
          <SelectTrigger className="w-[280px]">
            <SelectValue placeholder="Select a cycle" />
          </SelectTrigger>
          <SelectContent>
            {cycles.map((cycle) => (
              <SelectItem key={cycle.id} value={cycle.id}>
                {cycle.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loadingStats ? (
        <p className="text-muted-foreground">Loading stats...</p>
      ) : stats ? (
        <div className="grid gap-4 md:grid-cols-2">
          {REMINDER_TYPES.map((rt) => (
            <Card key={rt.key}>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">{rt.title}</CardTitle>
                <CardDescription>{rt.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        stats[rt.statKey] > 0 ? "destructive" : "secondary"
                      }
                    >
                      {stats[rt.statKey]}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {rt.label}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    disabled={
                      stats[rt.statKey] === 0 || sendingType === rt.key
                    }
                    onClick={() => sendReminder(rt.key)}
                  >
                    {sendingType === rt.key
                      ? "Sending..."
                      : "Send Reminder"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground">
          Select an appraisal cycle to view pending items.
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Reminder History</CardTitle>
          <CardDescription>
            Recently sent reminder notifications
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loadingHistory ? (
            <p className="text-muted-foreground">Loading history...</p>
          ) : history.length === 0 ? (
            <p className="text-muted-foreground">
              No reminders have been sent yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sent To</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Read</TableHead>
                  <TableHead>Sent At</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">
                      <div>
                        <div>{item.user.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {item.user.employeeId}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{item.title}</TableCell>
                    <TableCell className="max-w-[300px] truncate">
                      {item.message}
                    </TableCell>
                    <TableCell>
                      <Badge variant={item.read ? "secondary" : "outline"}>
                        {item.read ? "Read" : "Unread"}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatDate(item.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
