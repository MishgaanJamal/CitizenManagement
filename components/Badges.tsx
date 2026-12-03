import { AlertOctagon, AlertTriangle, ArrowDown, CheckCircle2, Clock, Loader, Minus, XCircle } from "lucide-react";
import type { Priority, Status } from "@/lib/types";

// Each badge pairs color with an icon and a text label, so meaning never relies on color alone.
const STATUS_STYLE: Record<Status, { cls: string; Icon: typeof Clock }> = {
  Pending: { cls: "bg-amber-50 text-amber-800 ring-amber-200", Icon: Clock },
  "In Progress": { cls: "bg-sky-50 text-sky-800 ring-sky-200", Icon: Loader },
  Resolved: { cls: "bg-emerald-50 text-emerald-800 ring-emerald-200", Icon: CheckCircle2 },
  Rejected: { cls: "bg-slate-100 text-slate-700 ring-slate-300", Icon: XCircle },
};

const PRIORITY_STYLE: Record<Priority, { cls: string; Icon: typeof Clock }> = {
  Low: { cls: "bg-slate-50 text-slate-700 ring-slate-200", Icon: ArrowDown },
  Medium: { cls: "bg-yellow-50 text-yellow-800 ring-yellow-200", Icon: Minus },
  High: { cls: "bg-orange-50 text-orange-800 ring-orange-200", Icon: AlertTriangle },
  Critical: { cls: "bg-red-50 text-red-800 ring-red-200", Icon: AlertOctagon },
};

const base = "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset";

export function StatusBadge({ status }: { status: Status }) {
  const { cls, Icon } = STATUS_STYLE[status];
  return (
    <span className={`${base} ${cls}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  const { cls, Icon } = PRIORITY_STYLE[priority];
  return (
    <span className={`${base} ${cls}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {priority}
    </span>
  );
}

/** Chart fill colors for statuses, kept with the badge styles so they stay consistent. */
export const STATUS_CHART_COLOR: Record<Status, string> = {
  Pending: "#d97706",
  "In Progress": "#0284c7",
  Resolved: "#059669",
  Rejected: "#64748b",
};
