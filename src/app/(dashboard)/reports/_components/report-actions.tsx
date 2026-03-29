"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface ReportActionsProps {
  reportId: string;
  cycleName: string;
  status: string;
}

export function ReportActions({ reportId, cycleName, status }: ReportActionsProps) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isDraft = status === "DRAFT";

  const handleDiscard = async () => {
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/reports/${reportId}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Failed to discard report");
        return;
      }
      setConfirmOpen(false);
      router.refresh();
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-2">
        <Link href={`/reports/${reportId}`}>
          <Button variant="outline" size="sm">View</Button>
        </Link>
        {isDraft && (
          <>
            <Link href={`/reports/${reportId}/edit`}>
              <Button size="sm">Continue</Button>
            </Link>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => { setError(null); setConfirmOpen(true); }}
            >
              Discard Draft
            </Button>
          </>
        )}
      </div>

      <Dialog open={confirmOpen} onOpenChange={(open) => { if (!open) { setConfirmOpen(false); setError(null); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Discard Draft Report?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This will permanently delete your draft report for{" "}
            <span className="font-semibold text-foreground">{cycleName}</span>{" "}
            and all data entered so far. You can then create a fresh report for the same cycle.
          </p>
          <p className="text-sm font-medium text-destructive">This action cannot be undone.</p>
          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => { setConfirmOpen(false); setError(null); }}
              disabled={deleting}
            >
              Keep Draft
            </Button>
            <Button variant="destructive" onClick={handleDiscard} disabled={deleting}>
              {deleting ? "Discarding..." : "Yes, Discard"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
