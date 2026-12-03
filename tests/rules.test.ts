/**
 * Tests for the predefined classification rules and sample data.
 * Run with: npm test   (uses Node's built-in test runner, no extra packages)
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { assignPriority, generateTrackingId, suggestDepartment } from "../lib/classifier.ts";
import { buildSampleComplaints } from "../lib/sampleData.ts";
import { DEPARTMENTS } from "../lib/constants.ts";

test("department suggestions follow the brief's examples", () => {
  const cases: [string, string][] = [
    ["There is water leakage from the main pipe on our street", "Municipal Services"],
    ["Severe water shortage in our sector since Monday", "Municipal Services"],
    ["Power outage in the whole block since last night", "Electricity"],
    ["The hospital has no beds and the emergency ward is dirty", "Health"],
    ["School facilities are poor, the classroom has no desks", "Education"],
    ["Garbage has not been picked up; waste collection stopped", "Sanitation"],
  ];
  for (const [text, expected] of cases) {
    assert.equal(suggestDepartment(text).department, expected, text);
  }
});

test("no keywords means no suggestion", () => {
  const r = suggestDepartment("I would like to share some general feedback.");
  assert.equal(r.department, null);
  assert.deepEqual(r.matchedKeywords, []);
});

test("whole-word matching avoids false positives", () => {
  // "business" must not match "bus"; "parking" must not match "park".
  assert.equal(suggestDepartment("My business license is delayed").department, null);
});

test("priority levels: Critical, High, Medium, Low", () => {
  assert.equal(assignPriority("A live wire is sparking near the school gate", "Other").priority, "Critical");
  assert.equal(assignPriority("No water in our area for several days", "Other").priority, "High");
  assert.equal(assignPriority("The bench in the park is broken", "Other").priority, "Medium");
  assert.equal(assignPriority("Please add more benches to the park", "Other").priority, "Low");
});

test("category minimum raises priority but never lowers it", () => {
  assert.equal(assignPriority("Please check the area", "Safety Hazard").priority, "High");
  assert.equal(assignPriority("Gas leak in the building", "Service Disruption").priority, "Critical");
});

test("every priority decision explains itself", () => {
  const r = assignPriority("Please add more benches", "Other");
  assert.equal(r.reasons.length, 1);
  assert.match(r.reasons[0], /Default rule/);
  const r2 = assignPriority("Fire in the transformer", "Safety Hazard");
  assert.ok(r2.reasons.some((x) => x.includes('"fire"')));
  assert.ok(r2.reasons.some((x) => x.startsWith("Category rule")));
});

test("rules are deterministic", () => {
  const text = "Sewage overflowing near the hospital, patients affected";
  assert.deepEqual(assignPriority(text, "Safety Hazard"), assignPriority(text, "Safety Hazard"));
  assert.deepEqual(suggestDepartment(text), suggestDepartment(text));
});

test("tracking IDs have the right format and are unique", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 2000; i++) {
    const id = generateTrackingId(seen, new Date("2026-06-01"));
    assert.match(id, /^CC-2026-[2-9A-HJ-NP-Z]{6}$/);
    assert.ok(!seen.has(id));
    seen.add(id);
  }
});

test("sample data: 10 complaints, unique IDs, varied departments, statuses and priorities", () => {
  const samples = buildSampleComplaints(new Date("2026-12-01T12:00:00Z"));
  assert.equal(samples.length, 10);
  assert.equal(new Set(samples.map((s) => s.id)).size, 10);
  assert.ok(new Set(samples.map((s) => s.department)).size >= 7);
  assert.ok(samples.every((s) => DEPARTMENTS.includes(s.department)));
  for (const st of ["Pending", "In Progress", "Resolved"]) {
    assert.ok(samples.some((s) => s.status === st), `has ${st}`);
  }
  for (const p of ["Medium", "High", "Critical"]) {
    assert.ok(samples.some((s) => s.priority === p), `has ${p}`);
  }
  for (const s of samples) {
    assert.equal(s.history[0].status, "Pending");
    assert.equal(s.history[s.history.length - 1].status, s.status);
    assert.ok(s.updatedAt >= s.createdAt);
  }
});
