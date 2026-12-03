"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowDownUp, Eye, FilterX, Search } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import AdminNotice from "@/components/AdminNotice";
import DemoDataControls from "@/components/DemoDataControls";
import { PriorityBadge, StatusBadge } from "@/components/Badges";
import { DEPARTMENTS, PRIORITIES, PRIORITY_RANK, STATUSES } from "@/lib/constants";
import { updateStatus, useComplaints } from "@/lib/storage";
import { formatDate } from "@/lib/format";
import type { Department, Priority, Status } from "@/lib/types";

type SortKey = "newest" | "oldest" | "priority";

export default function ManageComplaintsPage() {
  const { complaints, ready } = useComplaints();
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState<Department | "">("");
  const [priority, setPriority] = useState<Priority | "">("");
  const [status, setStatus] = useState<Status | "">("");
  const [sort, setSort] = useState<SortKey>("newest");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return complaints
      .filter((c) => !department || c.department === department)
      .filter((c) => !priority || c.priority === priority)
      .filter((c) => !status || c.status === status)
      .filter(
        (c) =>
          !q ||
          [c.id, c.name, c.email, c.description, c.category, c.department].some((v) => v.toLowerCase().includes(q)),
      )
      .sort((a, b) => {
        if (sort === "oldest") return a.createdAt.localeCompare(b.createdAt);
        if (sort === "priority")
          return PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority] || b.createdAt.localeCompare(a.createdAt);
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [complaints, query, department, priority, status, sort]);

  const hasFilters = query || department || priority || status;
  const resetFilters = () => {
    setQuery("");
    setDepartment("");
    setPriority("");
    setStatus("");
  };

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Manage complaints"
        description="Search, filter and update complaints. Select a complaint to see full details and add notes."
        actions={<DemoDataControls count={complaints.length} />}
      />
      <AdminNotice />

      <div className="card mb-4 grid gap-3 p-4 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
        <div>
          <label htmlFor="q" className="label">
            Search
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <input
              id="q"
              className="input pl-9"
              placeholder="ID, name, email or keyword"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
        <Select id="dept" label="Department" value={department} onChange={(v) => setDepartment(v as Department | "")} options={DEPARTMENTS} all="All departments" />
        <Select id="prio" label="Priority" value={priority} onChange={(v) => setPriority(v as Priority | "")} options={PRIORITIES} all="All priorities" />
        <Select id="stat" label="Status" value={status} onChange={(v) => setStatus(v as Status | "")} options={STATUSES} all="All statuses" />
        <div>
          <label htmlFor="sort" className="label flex items-center gap-1">
            <ArrowDownUp className="h-3.5 w-3.5" aria-hidden /> Sort
          </label>
          <select id="sort" className="input" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="priority">Highest priority</option>
          </select>
        </div>
      </div>

      <div className="mb-3 flex items-center justify-between text-sm text-slate-600">
        <p role="status">
          Showing <strong>{filtered.length}</strong> of {complaints.length} complaint{complaints.length === 1 ? "" : "s"}
        </p>
        {hasFilters && (
          <button type="button" onClick={resetFilters} className="inline-flex items-center gap-1 font-medium text-teal-700 hover:text-teal-900">
            <FilterX className="h-4 w-4" aria-hidden /> Clear filters
          </button>
        )}
      </div>

      {!ready ? (
        <p className="text-sm text-slate-500">Loading…</p>
      ) : filtered.length === 0 ? (
        <div className="card p-10 text-center text-sm text-slate-600">
          {complaints.length === 0
            ? "No complaints stored. Load the sample data to get started."
            : "No complaints match your search and filters."}
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="card hidden overflow-x-auto lg:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Tracking ID</th>
                  <th className="px-4 py-3 font-medium">Citizen</th>
                  <th className="px-4 py-3 font-medium">Department / Category</th>
                  <th className="px-4 py-3 font-medium">Priority</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Submitted</th>
                  <th className="px-4 py-3 font-medium">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((c) => (
                  <tr key={c.id} className="align-top hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs font-medium whitespace-nowrap text-navy-900">{c.id}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-navy-900">{c.name}</p>
                      <p className="text-xs text-slate-500">{c.email}</p>
                    </td>
                    <td className="max-w-xs px-4 py-3">
                      <p className="text-navy-900">{c.department}</p>
                      <p className="text-xs text-slate-500">{c.category}</p>
                      <p className="mt-1 line-clamp-1 text-xs text-slate-500" title={c.description}>
                        {c.description}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="px-4 py-3">
                      <label className="sr-only" htmlFor={`status-${c.id}`}>
                        Status for {c.id}
                      </label>
                      <select
                        id={`status-${c.id}`}
                        className="input w-36 py-1 text-xs"
                        value={c.status}
                        onChange={(e) => updateStatus(c.id, e.target.value as Status, "Status updated from complaint list")}
                      >
                        {STATUSES.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap text-slate-600">{formatDate(c.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/admin/complaints/${c.id}`} className="btn-outline px-3 py-1.5 text-xs">
                        <Eye className="h-3.5 w-3.5" aria-hidden /> View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile / tablet cards */}
          <ul className="space-y-3 lg:hidden">
            {filtered.map((c) => (
              <li key={c.id}>
                <Link href={`/admin/complaints/${c.id}`} className="card block p-4 hover:border-teal-500">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-mono text-xs font-medium text-navy-900">{c.id}</p>
                    <span className="text-xs text-slate-500">{formatDate(c.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-navy-900">
                    {c.department} · <span className="font-normal text-slate-600">{c.category}</span>
                  </p>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">{c.description}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <PriorityBadge priority={c.priority} />
                    <StatusBadge status={c.status} />
                    <span className="ml-auto text-xs text-slate-500">{c.name}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

function Select({
  id,
  label,
  value,
  onChange,
  options,
  all,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
  all: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{all}</option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}
