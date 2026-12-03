"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, FileSearch, MessageSquarePlus, RefreshCw, StickyNote } from "lucide-react";
import AdminNotice from "@/components/AdminNotice";
import StatusTimeline from "@/components/StatusTimeline";
import RuleNotice from "@/components/RuleNotice";
import { PriorityBadge, StatusBadge } from "@/components/Badges";
import { STATUSES } from "@/lib/constants";
import { addNote, updateStatus, useComplaint } from "@/lib/storage";
import { formatDate, formatDateTime } from "@/lib/format";
import type { Status } from "@/lib/types";

export default function ComplaintDetailPage() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params.id ?? "");
  const { complaint, ready } = useComplaint(id);

  const [newStatus, setNewStatus] = useState<Status>("Pending");
  const [statusComment, setStatusComment] = useState("");
  const [note, setNote] = useState("");
  const [flash, setFlash] = useState<string | null>(null);

  useEffect(() => {
    if (complaint) setNewStatus(complaint.status);
  }, [complaint?.status]); // eslint-disable-line react-hooks/exhaustive-deps

  const showFlash = (msg: string) => {
    setFlash(msg);
    setTimeout(() => setFlash(null), 2500);
  };

  if (!ready) return <p className="text-sm text-slate-500">Loading…</p>;

  if (!complaint) {
    return (
      <div className="card flex flex-col items-center p-12 text-center">
        <FileSearch className="h-10 w-10 text-slate-400" aria-hidden />
        <h1 className="mt-3 font-semibold text-navy-900">Complaint not found</h1>
        <p className="mt-1 text-sm text-slate-600">
          No complaint with ID <span className="font-mono">{id}</span> exists in this browser.
        </p>
        <Link href="/admin/complaints" className="btn-outline mt-4">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back to complaints
        </Link>
      </div>
    );
  }

  const onStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (newStatus === complaint.status) return;
    updateStatus(complaint.id, newStatus, statusComment);
    setStatusComment("");
    showFlash(`Status changed to ${newStatus}.`);
  };

  const onNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    addNote(complaint.id, note);
    setNote("");
    showFlash("Note added.");
  };

  const departmentDiffers = complaint.suggestedDepartment && complaint.suggestedDepartment !== complaint.department;

  return (
    <>
      <Link href="/admin/complaints" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-teal-700 hover:text-teal-900">
        <ArrowLeft className="h-4 w-4" aria-hidden /> All complaints
      </Link>

      <div className="mb-6 flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Complaint details</p>
          <h1 className="mt-1 font-mono text-2xl font-bold text-navy-900">{complaint.id}</h1>
          <p className="mt-1 text-sm text-slate-600">
            Submitted {formatDateTime(complaint.createdAt)} · Last updated {formatDateTime(complaint.updatedAt)}
          </p>
        </div>
        <div className="flex gap-2">
          <PriorityBadge priority={complaint.priority} />
          <StatusBadge status={complaint.status} />
        </div>
      </div>
      <AdminNotice />

      {flash && (
        <p role="status" className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {flash}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="font-semibold text-navy-900">Complaint information</h2>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <Item label="Citizen name" value={complaint.name} />
              <Item label="Email" value={<a href={`mailto:${complaint.email}`} className="text-teal-700 underline underline-offset-2">{complaint.email}</a>} />
              <Item label="Department" value={complaint.department} />
              <Item label="Category" value={complaint.category} />
              <Item label="Submission date" value={formatDate(complaint.createdAt)} />
              <Item
                label="Rule-suggested department"
                value={
                  complaint.suggestedDepartment ? (
                    <>
                      {complaint.suggestedDepartment}
                      {departmentDiffers && (
                        <span className="ml-2 rounded bg-amber-50 px-1.5 py-0.5 text-xs text-amber-800 ring-1 ring-amber-200">
                          differs from selected
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-slate-500">No keyword match</span>
                  )
                }
              />
            </dl>
            <h3 className="mt-6 text-sm font-semibold text-navy-900">Description</h3>
            <p className="mt-2 whitespace-pre-wrap rounded-md bg-slate-50 p-4 text-sm text-slate-700">{complaint.description}</p>

            <h3 className="mt-6 text-sm font-semibold text-navy-900">Priority rules applied</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
              {complaint.priorityReasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <div className="mt-3">
              <RuleNotice compact />
            </div>
          </section>

          <section className="card p-6">
            <h2 className="flex items-center gap-2 font-semibold text-navy-900">
              <StickyNote className="h-4 w-4 text-teal-700" aria-hidden /> Administrative notes
              <span className="text-xs font-normal text-slate-500">(internal, not shown to citizens)</span>
            </h2>
            {complaint.notes.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No notes yet.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {[...complaint.notes].reverse().map((n) => (
                  <li key={n.id} className="rounded-md border border-slate-200 bg-slate-50 p-3">
                    <p className="whitespace-pre-wrap text-sm text-slate-700">{n.text}</p>
                    <p className="mt-1 text-xs text-slate-500">{formatDateTime(n.createdAt)}</p>
                  </li>
                ))}
              </ul>
            )}
            <form onSubmit={onNote} className="mt-4 space-y-2">
              <label htmlFor="note" className="label">
                Add a note
              </label>
              <textarea
                id="note"
                className="input min-h-24"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Called the citizen to confirm the location. Crew assigned for Thursday."
                maxLength={1000}
              />
              <div className="flex justify-end">
                <button type="submit" className="btn-navy" disabled={!note.trim()}>
                  <MessageSquarePlus className="h-4 w-4" aria-hidden /> Add note
                </button>
              </div>
            </form>
          </section>
        </div>

        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="flex items-center gap-2 font-semibold text-navy-900">
              <RefreshCw className="h-4 w-4 text-teal-700" aria-hidden /> Update status
            </h2>
            <form onSubmit={onStatus} className="mt-4 space-y-3">
              <div>
                <label htmlFor="new-status" className="label">
                  New status
                </label>
                <select id="new-status" className="input" value={newStatus} onChange={(e) => setNewStatus(e.target.value as Status)}>
                  {STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="status-comment" className="label">
                  Update message <span className="font-normal text-slate-500">(visible to the citizen)</span>
                </label>
                <input
                  id="status-comment"
                  className="input"
                  value={statusComment}
                  onChange={(e) => setStatusComment(e.target.value)}
                  placeholder="Optional"
                  maxLength={300}
                />
              </div>
              <button type="submit" className="btn-primary w-full" disabled={newStatus === complaint.status}>
                Save status
              </button>
            </form>
          </section>

          <section className="card p-6">
            <h2 className="mb-4 font-semibold text-navy-900">Status history</h2>
            <StatusTimeline history={complaint.history} />
          </section>
        </div>
      </div>
    </>
  );
}

function Item({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-slate-500">{label}</dt>
      <dd className="mt-0.5 font-medium text-navy-900">{value}</dd>
    </div>
  );
}
