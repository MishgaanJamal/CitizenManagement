import type { StatusEvent } from "@/lib/types";
import { formatDateTime } from "@/lib/format";
import { StatusBadge } from "./Badges";

export default function StatusTimeline({ history }: { history: StatusEvent[] }) {
  const items = [...history].reverse(); // newest first
  return (
    <ol className="relative ml-2 border-l-2 border-slate-200">
      {items.map((e, i) => (
        <li key={`${e.at}-${i}`} className="mb-5 ml-5 last:mb-0">
          <span
            className={`absolute -left-[7px] mt-1.5 h-3 w-3 rounded-full ring-4 ring-white ${
              i === 0 ? "bg-teal-600" : "bg-slate-300"
            }`}
            aria-hidden
          />
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={e.status} />
            <time className="text-xs text-slate-500" dateTime={e.at}>
              {formatDateTime(e.at)}
            </time>
          </div>
          {e.comment && <p className="mt-1 text-sm text-slate-600">{e.comment}</p>}
        </li>
      ))}
    </ol>
  );
}
