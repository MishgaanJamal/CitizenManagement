import { AlertTriangle, BookOpenCheck, Building2, Gauge } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { PriorityBadge } from "@/components/Badges";
import { CATEGORY_MIN_PRIORITY, DEPARTMENT_RULES, PRIORITY_RULES } from "@/lib/classifier";

export const metadata = { title: "How Rules Work | CitizenConnect" };

export default function RulesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Transparency"
        title="How automatic classification works"
        description="CitizenConnect suggests a department and assigns a priority using predefined rules written by people. This page lists every rule the system uses."
      />

      <div className="mb-8 flex gap-3 rounded-lg border border-teal-100 bg-teal-50 p-5 text-teal-900">
        <BookOpenCheck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
        <div className="space-y-1 text-sm">
          <p className="font-semibold">These are predefined rules, not AI-generated decisions.</p>
          <p>
            The rules are plain keyword lists and if/then logic in JavaScript. No machine learning model, AI service
            or external API is involved. The same complaint text always produces the same result, and every result
            shows which rule produced it. Administrators can review every complaint.
          </p>
        </div>
      </div>

      <section className="card mb-8 p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-navy-900">
          <Building2 className="h-5 w-5 text-teal-700" aria-hidden /> 1. Department suggestion
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Each keyword found in the description gives that department one point. The department with the most points
          is suggested. On a tie, the department listed first below wins. If nothing matches, no department is
          suggested. <strong>The citizen always makes the final choice</strong>; the suggestion is only a hint.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2 pr-4 font-medium">Department</th>
                <th className="py-2 font-medium">Keywords that point to it</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {DEPARTMENT_RULES.map((r) => (
                <tr key={r.department} className="align-top">
                  <td className="py-3 pr-4 font-medium whitespace-nowrap text-navy-900">{r.department}</td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {r.keywords.map((k) => (
                        <span key={k} className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                          {k}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card mb-8 p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-navy-900">
          <Gauge className="h-5 w-5 text-teal-700" aria-hidden /> 2. Priority assignment
        </h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-slate-600">
          <li>Every complaint starts at <strong>Low</strong> priority.</li>
          <li>If the description contains a keyword from a level below, priority rises to that level.</li>
          <li>If the selected category has a minimum priority, priority rises to at least that minimum.</li>
          <li>The final priority is the highest level reached. Rules never lower a priority.</li>
        </ol>

        <div className="mt-5 space-y-4">
          {PRIORITY_RULES.map((r) => (
            <div key={r.priority} className="rounded-md border border-slate-200 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <PriorityBadge priority={r.priority} />
                <span className="text-sm font-medium text-navy-900">{r.label}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {r.keywords.map((k) => (
                  <span key={k} className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                    {k}
                  </span>
                ))}
              </div>
            </div>
          ))}
          <div className="rounded-md border border-slate-200 p-4">
            <div className="flex items-center gap-2">
              <PriorityBadge priority="Low" />
              <span className="text-sm font-medium text-navy-900">Default when no rule matches</span>
            </div>
          </div>
        </div>

        <h3 className="mt-6 text-sm font-semibold text-navy-900">Category minimums</h3>
        <ul className="mt-2 space-y-2 text-sm text-slate-600">
          {Object.entries(CATEGORY_MIN_PRIORITY).map(([cat, p]) => (
            <li key={cat} className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-navy-900">{cat}</span> is always at least
              <PriorityBadge priority={p!} />
            </li>
          ))}
        </ul>
      </section>

      <section className="card p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-navy-900">
          <AlertTriangle className="h-5 w-5 text-teal-700" aria-hidden /> Limitations
        </h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
          <li>Keyword rules don&apos;t understand context or negation (&quot;no fire&quot; still matches &quot;fire&quot;).</li>
          <li>Spelling mistakes or other languages may not match any rule.</li>
          <li>That is why administrators review every complaint and can act on it whatever the assigned priority.</li>
        </ul>
      </section>
    </>
  );
}
