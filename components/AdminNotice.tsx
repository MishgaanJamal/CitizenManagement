import { Info } from "lucide-react";

export default function AdminNotice() {
  return (
    <p className="mb-6 flex items-start gap-2 rounded-md border border-navy-100 bg-navy-50 px-3 py-2 text-xs text-navy-700">
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
      Demonstration mode: the admin area has no login, and data lives only in this browser&apos;s localStorage. A real
      deployment would need authentication and a server-side database.
    </p>
  );
}
