import { Badge } from "@/components/ui/badge";

const STATUS_CONFIG: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  DRAFT: { label: "Draft", variant: "secondary" },
  SUBMITTED: { label: "Submitted", variant: "default" },
  UNDER_COLLEGIUM_REVIEW: { label: "Under Collegium Review", variant: "outline" },
  CHAIRMAN_REVIEW: { label: "Chairman Review", variant: "outline" },
  EMPOWERED_COMMITTEE_REVIEW: { label: "Empowered Committee Review", variant: "outline" },
  FINALIZED: { label: "Finalized", variant: "default" },
};

export function StatusBadge({ status }: { status: string }) {
  const config = STATUS_CONFIG[status] || { label: status, variant: "secondary" as const };
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
