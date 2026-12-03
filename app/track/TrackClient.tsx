"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Building2, CalendarDays, FileSearch, Search, Tag } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import StatusTimeline from "@/components/StatusTimeline";
import RuleNotice from "@/components/RuleNotice";
import { PriorityBadge, StatusBadge } from "@/components/Badges";
import { useComplaints } from "@/lib/storage";
import { formatDate, formatDateTime } from "@/lib/format";

function maskEmail(email: string) {
  const [user, domain] = email.split("@");
  if (!domain) return email;
  return `${user.slice(0, 2)}${"*".repeat(Math.max(user.length - 2, 1))}@${domain}`;
}

export default function TrackClient() {
  const router = useRouter();
  const params = useSearchParams();
  const queryId = (params.get("id") ?? "").trim().toUpperCase();
  const [input, setInput] = useState(queryId);
  const { complaints, ready } = useComplaints();

  useEffect(() => setInput(queryId), [queryId]);

  const complaint = queryId ? complaints.find((c) => c.id.toUpperCase() === queryId) : undefined;
  const sampleIds = complaints.filter((c) => c.isSample).slice(0, 3).map((c) => c.id);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const id = input.trim().toUpperCase();
    router.replace(id ? `/track?id=${encodeURIComponent(id)}` : "/track");
  };

  return (
    <>
      <PageHeader
        eyebrow="Citizen portal"
        title="Track a complaint"
        description="Enter the tracking ID you received when you submitted your complaint."
      />

      <form onSubmit={onSearch} className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="tracking-id" className="label">
            Tracking ID
          </label>
          <input
            id="tracking-id"
            className="input font-mono uppercase"
            placeholder="CC-2026-XXXXXX"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            autoComplete="off"
          />
        </div>
        <button type="submit" className="btn-primary">
          <Search className="h-4 w-4" aria-hidden /> Track
        </button>
      </form>

      {ready && sampleIds.length > 0 && !queryId && (
        <p className="mt-3 text-sm text-slate-500">
          Demo IDs to try:{" "}
          {sampleIds.map((id, i) => (
            <span key={id}>
              <button
                type="button"
                className="font-mono text-teal-700 underline underline-offset-2 hover:text-teal-900"
                onClick={() => router.replace(`/track?id=${id}`)}
              >
                {id}
              </button>
              {i < sampleIds.length - 1 && ", "}
            </span>
          ))}
        </p>
      )}

      <div className="mt-6">
        {!queryId ? null : !ready ? (
          <p className="text-sm text-slate-500">Loading…</p>
        ) : !complaint ? (
          <div className="card flex flex-col items-center p-10 text-center" role="alert">
            <FileSearch className="h-10 w-10 text-slate-400" aria-hidden />
            <h2 className="mt-3 font-semibold text-navy-900">No complaint found</h2>
            <p className="mt-1 max-w-md text-sm text-slate-600">
              We couldn&apos;t find a complaint with ID <span className="font-mono font-medium">{queryId}</span>. Check
              the ID and try again. Complaints are stored in the browser where they were submitted.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <section className="card p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Tracking ID</p>
                  <p className="font-mono text-xl font-bold text-navy-900">{complaint.id}</p>
                </div>
                <StatusBadge status={complaint.status} />
              </div>

              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                <Info Icon={Building2} label="Department" value={complaint.department} />
                <Info Icon={Tag} label="Category" value={complaint.category} />
                <Info Icon={CalendarDays} label="Submitted" value={formatDate(complaint.createdAt)} />
                <Info Icon={CalendarDays} label="Last updated" value={formatDateTime(complaint.updatedAt)} />
                <div>
                  <dt className="text-sm text-slate-500">Assigned priority</dt>
                  <dd className="mt-1">
                    <PriorityBadge priority={complaint.priority} />
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-slate-500">Submitted by</dt>
                  <dd className="mt-1 text-sm font-medium text-navy-900">
                    {complaint.name} <span className="font-normal text-slate-500">({maskEmail(complaint.email)})</span>
                  </dd>
                </div>
              </dl>

              <div className="mt-6">
                <h2 className="text-sm font-semibold text-navy-900">Complaint details</h2>
                <p className="mt-2 whitespace-pre-wrap rounded-md bg-slate-50 p-4 text-sm text-slate-700">
                  {complaint.description}
                </p>
              </div>

              <div className="mt-6">
                <h2 className="text-sm font-semibold text-navy-900">Why this priority?</h2>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
                  {complaint.priorityReasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                <div className="mt-3">
                  <RuleNotice compact />
                </div>
              </div>
            </section>

            <section className="card p-6">
              <h2 className="mb-4 font-semibold text-navy-900">Status history</h2>
              <StatusTimeline history={complaint.history} />
            </section>
          </div>
        )}
      </div>
    </>
  );
}

function Info({ Icon, label, value }: { Icon: typeof Tag; label: string; value: string }) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-sm text-slate-500">
        <Icon className="h-3.5 w-3.5" aria-hidden /> {label}
      </dt>
      <dd className="mt-1 text-sm font-medium text-navy-900">{value}</dd>
    </div>
  );
}
