"use client";

import Link from "next/link";
import { AlertOctagon, ArrowRight, CheckCircle2, Clock, Database, Inbox, Loader } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import AdminNotice from "@/components/AdminNotice";
import DemoDataControls from "@/components/DemoDataControls";
import { DepartmentChart, StatusChart } from "@/components/DashboardCharts";
import { PriorityBadge, StatusBadge } from "@/components/Badges";
import { useComplaints } from "@/lib/storage";
import { PRIORITY_RANK } from "@/lib/constants";
import { formatDate } from "@/lib/format";

export default function AdminDashboard() {
  const { complaints, ready } = useComplaints();

  const count = (pred: (c: (typeof complaints)[number]) => boolean) => complaints.filter(pred).length;
  const isOpen = (s: string) => s === "Pending" || s === "In Progress";
  const urgentOpen = complaints
    .filter((c) => PRIORITY_RANK[c.priority] >= PRIORITY_RANK.High && isOpen(c.status))
    .sort((a, b) => PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority] || a.createdAt.localeCompare(b.createdAt))
    .slice(0, 5);

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Dashboard"
        description="Overview of all complaints submitted through CitizenConnect."
        actions={<DemoDataControls count={complaints.length} />}
      />
      <AdminNotice />

      {!ready ? (
        <p className="text-sm text-slate-500">Loading…</p>
      ) : complaints.length === 0 ? (
        <div className="card flex flex-col items-center p-12 text-center">
          <Database className="h-10 w-10 text-slate-400" aria-hidden />
          <h2 className="mt-3 font-semibold text-navy-900">No complaints yet</h2>
          <p className="mt-1 max-w-md text-sm text-slate-600">
            Use <strong>Load sample data</strong> above to add 10 fictional complaints, or{" "}
            <Link href="/submit" className="text-teal-700 underline underline-offset-2">
              submit one
            </Link>{" "}
            through the citizen portal.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5" aria-label="Key figures">
            <StatCard label="Total complaints" value={complaints.length} Icon={Inbox} accent="bg-navy-50 text-navy-700" />
            <StatCard label="Pending" value={count((c) => c.status === "Pending")} Icon={Clock} accent="bg-amber-50 text-amber-700" />
            <StatCard label="In progress" value={count((c) => c.status === "In Progress")} Icon={Loader} accent="bg-sky-50 text-sky-700" />
            <StatCard label="Resolved" value={count((c) => c.status === "Resolved")} Icon={CheckCircle2} accent="bg-emerald-50 text-emerald-700" />
            <StatCard
              label="High priority"
              value={count((c) => PRIORITY_RANK[c.priority] >= PRIORITY_RANK.High)}
              Icon={AlertOctagon}
              accent="bg-red-50 text-red-700"
              hint={`${count((c) => c.priority === "Critical")} critical, ${count((c) => c.priority === "High")} high`}
            />
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div className="card p-5">
              <h2 className="font-semibold text-navy-900">Complaints by department</h2>
              <p className="text-xs text-slate-500">All statuses, sorted by count</p>
              <div className="mt-4">
                <DepartmentChart complaints={complaints} />
              </div>
            </div>
            <div className="card p-5">
              <h2 className="font-semibold text-navy-900">Complaints by status</h2>
              <p className="text-xs text-slate-500">Current status of every complaint</p>
              <div className="mt-4">
                <StatusChart complaints={complaints} />
              </div>
            </div>
          </section>

          <section className="card">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="font-semibold text-navy-900">Open high-priority complaints</h2>
                <p className="text-xs text-slate-500">Critical and High, still Pending or In Progress, oldest first</p>
              </div>
              <Link href="/admin/complaints" className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-medium text-teal-700 hover:text-teal-900">
                View all <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
            {urgentOpen.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">No open high-priority complaints.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {urgentOpen.map((c) => (
                  <li key={c.id}>
                    <Link
                      href={`/admin/complaints/${c.id}`}
                      className="flex flex-col gap-2 p-4 hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-xs text-slate-500">{c.id}</p>
                        <p className="truncate text-sm font-medium text-navy-900">{c.description}</p>
                        <p className="text-xs text-slate-500">
                          {c.department} · {formatDate(c.createdAt)}
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <PriorityBadge priority={c.priority} />
                        <StatusBadge status={c.status} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </>
  );
}
