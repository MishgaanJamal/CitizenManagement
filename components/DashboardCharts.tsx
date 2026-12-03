"use client";

import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DEPARTMENTS, STATUSES } from "@/lib/constants";
import type { Complaint } from "@/lib/types";
import { STATUS_CHART_COLOR } from "./Badges";

const AXIS = { fontSize: 12, fill: "#475569" };
const TEAL = "#0e8579";

function ChartTooltip({ active, payload }: { active?: boolean; payload?: { payload: { name: string; count: number } }[] }) {
  if (!active || !payload?.length) return null;
  const { name, count } = payload[0].payload;
  return (
    <div className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-medium text-navy-900">{name}</p>
      <p className="text-slate-600">
        {count} complaint{count === 1 ? "" : "s"}
      </p>
    </div>
  );
}

export function DepartmentChart({ complaints }: { complaints: Complaint[] }) {
  const data = DEPARTMENTS.map((d) => ({ name: d, count: complaints.filter((c) => c.department === d).length })).sort(
    (a, b) => b.count - a.count,
  );
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 32, bottom: 4, left: 8 }}>
          <CartesianGrid horizontal={false} stroke="#e2e8f0" />
          <XAxis type="number" allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="name" width={150} tick={AXIS} axisLine={false} tickLine={false} />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f1f5f9" }} isAnimationActive={false} />
          <Bar dataKey="count" fill={TEAL} radius={[0, 4, 4, 0]} barSize={18} isAnimationActive={false}>
            <LabelList dataKey="count" position="right" style={{ fontSize: 12, fill: "#334155" }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusChart({ complaints }: { complaints: Complaint[] }) {
  const data = STATUSES.map((s) => ({ name: s, count: complaints.filter((c) => c.status === s).length }));
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 24, right: 8, bottom: 4, left: -16 }}>
          <CartesianGrid vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="name" tick={AXIS} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f1f5f9" }} isAnimationActive={false} />
          <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={44} isAnimationActive={false}>
            {data.map((d) => (
              <Cell key={d.name} fill={STATUS_CHART_COLOR[d.name]} />
            ))}
            <LabelList dataKey="count" position="top" style={{ fontSize: 12, fill: "#334155" }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
