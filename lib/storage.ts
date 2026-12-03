"use client";

import { useSyncExternalStore } from "react";
import type { AdminNote, Category, Complaint, Department, Status } from "./types";
import { STORAGE_KEY } from "./constants";
import { assignPriority, generateTrackingId, suggestDepartment } from "./classifier";
import { buildSampleComplaints } from "./sampleData";

/* ------------------------------------------------------------------ */
/* Low-level localStorage access                                       */
/* ------------------------------------------------------------------ */

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedList: Complaint[] = [];
const EMPTY: Complaint[] = [];

function readAll(): Complaint[] {
  if (typeof window === "undefined") return EMPTY;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === cachedRaw) return cachedList; // stable reference for useSyncExternalStore
  cachedRaw = raw;
  try {
    const parsed = raw ? JSON.parse(raw) : [];
    cachedList = Array.isArray(parsed) ? (parsed as Complaint[]) : [];
  } catch {
    cachedList = []; // corrupted data: treat as empty instead of crashing
  }
  return cachedList;
}

function writeAll(list: Complaint[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keep multiple open tabs in sync.
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

export interface NewComplaintInput {
  name: string;
  email: string;
  department: Department;
  category: Category;
  description: string;
}

export function createComplaint(input: NewComplaintInput): Complaint {
  const list = readAll();
  const now = new Date();
  const nowIso = now.toISOString();
  const { priority, reasons } = assignPriority(input.description, input.category);
  const complaint: Complaint = {
    id: generateTrackingId(new Set(list.map((c) => c.id)), now),
    name: input.name.trim(),
    email: input.email.trim(),
    department: input.department,
    suggestedDepartment: suggestDepartment(input.description).department,
    category: input.category,
    description: input.description.trim(),
    priority,
    priorityReasons: reasons,
    status: "Pending",
    createdAt: nowIso,
    updatedAt: nowIso,
    notes: [],
    history: [{ status: "Pending", at: nowIso, comment: "Complaint received" }],
  };
  writeAll([complaint, ...list]);
  return complaint;
}

export function findComplaint(id: string): Complaint | undefined {
  const needle = id.trim().toUpperCase();
  return readAll().find((c) => c.id.toUpperCase() === needle);
}

export function updateStatus(id: string, status: Status, comment?: string) {
  const nowIso = new Date().toISOString();
  writeAll(
    readAll().map((c) =>
      c.id === id && c.status !== status
        ? {
            ...c,
            status,
            updatedAt: nowIso,
            history: [...c.history, { status, at: nowIso, comment: comment?.trim() || undefined }],
          }
        : c,
    ),
  );
}

export function addNote(id: string, text: string) {
  const nowIso = new Date().toISOString();
  const note: AdminNote = { id: `${id}-${Date.now()}`, text: text.trim(), createdAt: nowIso };
  writeAll(
    readAll().map((c) => (c.id === id ? { ...c, notes: [...c.notes, note], updatedAt: nowIso } : c)),
  );
}

/** Adds the 10 sample complaints, replacing any earlier copies of them; keeps real submissions. */
export function loadSampleData() {
  const samples = buildSampleComplaints();
  const sampleIds = new Set(samples.map((s) => s.id));
  const kept = readAll().filter((c) => !sampleIds.has(c.id));
  writeAll([...kept, ...samples].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
}

/** Removes all complaints (sample and submitted) from this browser. */
export function clearAllData() {
  writeAll([]);
}

/* ------------------------------------------------------------------ */
/* React hook                                                          */
/* ------------------------------------------------------------------ */

/**
 * Returns the stored complaints and whether the browser store has been read yet.
 * During server rendering `ready` is false, which avoids hydration mismatches.
 */
export function useComplaints(): { complaints: Complaint[]; ready: boolean } {
  const complaints = useSyncExternalStore(subscribe, readAll, () => EMPTY);
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return { complaints, ready };
}

export function useComplaint(id: string): { complaint: Complaint | undefined; ready: boolean } {
  const { complaints, ready } = useComplaints();
  const needle = id.trim().toUpperCase();
  return { complaint: complaints.find((c) => c.id.toUpperCase() === needle), ready };
}
