/**
 * RULE-BASED CLASSIFICATION
 * -------------------------
 * Everything in this file is a fixed, human-written rule: keyword lists and
 * if/then logic. There is no machine learning, no AI model and no external API.
 * The same input always produces the same output, and every decision returns
 * the list of rules that produced it so it can be explained to the citizen.
 */
import type { Category, Department, Priority } from "./types.ts";
import { PRIORITY_RANK } from "./constants.ts";

export interface DepartmentRule {
  department: Department;
  keywords: string[];
}

/** Department suggestion rules: each keyword found in the text gives that department one point. */
export const DEPARTMENT_RULES: DepartmentRule[] = [
  {
    department: "Municipal Services",
    keywords: [
      "water leakage", "water leak", "leaking pipe", "pipe burst", "burst pipe", "water shortage",
      "no water", "water supply", "tap water", "drinking water", "pothole", "street light",
      "streetlight", "road repair", "broken road", "drainage", "storm drain", "park",
    ],
  },
  {
    department: "Electricity",
    keywords: [
      "power outage", "power cut", "blackout", "load shedding", "load-shedding", "no electricity",
      "electricity", "transformer", "voltage", "live wire", "electric pole", "meter reading",
      "electric bill", "power supply",
    ],
  },
  {
    department: "Health",
    keywords: [
      "hospital", "clinic", "doctor", "nurse", "medicine", "emergency ward", "ambulance",
      "patient", "health centre", "health center", "vaccination", "vaccine", "pharmacy", "outbreak",
    ],
  },
  {
    department: "Education",
    keywords: [
      "school", "teacher", "classroom", "student", "college", "textbook", "exam",
      "scholarship", "university", "admission", "headmaster", "principal",
    ],
  },
  {
    department: "Sanitation",
    keywords: [
      "garbage", "waste collection", "trash", "rubbish", "litter", "dump", "sewage", "sewer",
      "overflowing bin", "waste", "public toilet", "stench", "foul smell",
    ],
  },
  {
    department: "Transport",
    keywords: [
      "bus", "traffic signal", "traffic light", "public transport", "bus stop", "metro",
      "train", "taxi", "route", "driving licence", "driving license", "vehicle registration",
    ],
  },
  {
    department: "Police & Public Safety",
    keywords: [
      "theft", "robbery", "stolen", "harassment", "police", "crime", "assault",
      "vandalism", "patrol", "noise complaint", "illegal parking",
    ],
  },
  {
    department: "Revenue & Taxation",
    keywords: [
      "property tax", "tax", "land record", "registry", "stamp duty", "refund",
      "assessment", "mutation", "challan",
    ],
  },
];

export interface DepartmentSuggestion {
  department: Department | null;
  matchedKeywords: string[];
  score: number;
}

function normalise(text: string): string {
  return ` ${text.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ")} `;
}

function contains(haystack: string, keyword: string): boolean {
  // Whole-word / whole-phrase match (plus a simple plural) so "bus" does not match "business".
  return haystack.includes(` ${keyword} `) || haystack.includes(` ${keyword}s `);
}

/**
 * Rule: count keyword matches per department; the department with the most
 * matches is suggested. Ties go to the department listed first in DEPARTMENT_RULES.
 * No matches means no suggestion.
 */
export function suggestDepartment(description: string): DepartmentSuggestion {
  const text = normalise(description);
  let best: DepartmentSuggestion = { department: null, matchedKeywords: [], score: 0 };
  for (const rule of DEPARTMENT_RULES) {
    const matched = rule.keywords.filter((k) => contains(text, k));
    if (matched.length > best.score) {
      best = { department: rule.department, matchedKeywords: matched, score: matched.length };
    }
  }
  return best;
}

export interface PriorityRule {
  priority: Exclude<Priority, "Low">;
  label: string;
  keywords: string[];
}

/** Priority keyword rules, listed from most to least severe. */
export const PRIORITY_RULES: PriorityRule[] = [
  {
    priority: "Critical",
    label: "Immediate danger to life or health",
    keywords: [
      "fire", "electrocution", "electrocuted", "live wire", "gas leak", "explosion", "collapse",
      "collapsed", "death", "died", "dying", "unconscious", "outbreak", "life threatening",
      "life-threatening", "emergency", "sparking", "contaminated water", "flooding",
    ],
  },
  {
    priority: "High",
    label: "Essential service down or vulnerable people affected",
    keywords: [
      "no water", "water shortage", "power outage", "blackout", "no electricity", "sewage",
      "injury", "injured", "unsafe", "dangerous", "children", "elderly", "disabled", "patients",
      "several days", "for days", "week", "weeks", "urgent", "hazard",
    ],
  },
  {
    priority: "Medium",
    label: "Service degraded or delayed",
    keywords: [
      "broken", "damaged", "leak", "leakage", "delay", "delayed", "irregular", "not working",
      "overflowing", "dirty", "missing", "pending", "late", "rude", "absent",
    ],
  },
];

/** Category rule: some categories set a minimum priority regardless of wording. */
export const CATEGORY_MIN_PRIORITY: Partial<Record<Category, Priority>> = {
  "Safety Hazard": "High",
  "Service Disruption": "Medium",
  "Infrastructure Damage": "Medium",
};

export interface PriorityResult {
  priority: Priority;
  reasons: string[];
}

/**
 * Priority rules, in order:
 *  1. Start at Low.
 *  2. For each keyword rule (Critical, High, Medium) that matches, raise to that level.
 *  3. If the chosen category has a minimum priority, raise to at least that level.
 * The final priority is the highest level reached. Every rule that fired is listed.
 */
export function assignPriority(description: string, category: Category | ""): PriorityResult {
  const text = normalise(description);
  let priority: Priority = "Low";
  const reasons: string[] = [];

  for (const rule of PRIORITY_RULES) {
    const matched = rule.keywords.filter((k) => contains(text, k));
    if (matched.length > 0) {
      const quoted = matched.map((m) => `"${m}"`).join(", ");
      reasons.push(`${rule.priority} rule (${rule.label}): matched ${quoted}`);
      if (PRIORITY_RANK[rule.priority] > PRIORITY_RANK[priority]) priority = rule.priority;
    }
  }

  const minimum = category ? CATEGORY_MIN_PRIORITY[category] : undefined;
  if (minimum) {
    reasons.push(`Category rule: "${category}" complaints are at least ${minimum} priority`);
    if (PRIORITY_RANK[minimum] > PRIORITY_RANK[priority]) priority = minimum;
  }

  if (reasons.length === 0) {
    reasons.push("Default rule: no priority keywords matched, so priority is Low");
  }
  return { priority, reasons };
}

/** Tracking ID: CC-<year>-<6 chars>, avoiding look-alike characters (0/O, 1/I). */
export function generateTrackingId(existing: Set<string> = new Set(), now = new Date()): string {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  for (;;) {
    let suffix = "";
    for (let i = 0; i < 6; i++) suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
    const id = `CC-${now.getFullYear()}-${suffix}`;
    if (!existing.has(id)) return id;
  }
}
