import type { LucideIcon } from "lucide-react";

interface Props {
  label: string;
  value: number;
  Icon: LucideIcon;
  accent: string; // tailwind classes for the icon chip
  hint?: string;
}

export default function StatCard({ label, value, Icon, accent, hint }: Props) {
  return (
    <div className="card flex items-start justify-between p-5">
      <div>
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className="mt-1 text-3xl font-semibold tabular-nums text-navy-900">{value}</p>
        {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      </div>
      <span className={`flex h-10 w-10 items-center justify-center rounded-md ${accent}`}>
        <Icon className="h-5 w-5" aria-hidden />
      </span>
    </div>
  );
}
