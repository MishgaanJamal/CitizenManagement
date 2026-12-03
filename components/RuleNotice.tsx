import Link from "next/link";
import { BookOpenCheck } from "lucide-react";

/** Standard disclosure shown wherever a rule-based decision is displayed. */
export default function RuleNotice({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex gap-3 rounded-md border border-teal-100 bg-teal-50 p-3 text-sm text-teal-800">
      <BookOpenCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <p>
        <strong className="font-semibold">Predefined rules, not AI.</strong>{" "}
        {compact
          ? "Suggestions come from fixed keyword rules written in advance."
          : "The department suggestion and priority come from fixed keyword rules written in advance. No AI model or external service is used, and the same text always gives the same result."}{" "}
        <Link href="/rules" className="font-medium underline underline-offset-2 hover:text-teal-900">
          See the rules
        </Link>
      </p>
    </div>
  );
}
