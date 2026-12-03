import type { Category, Department, Priority, Status } from "./types.ts";

export const DEPARTMENTS: Department[] = [
  "Municipal Services",
  "Electricity",
  "Health",
  "Education",
  "Sanitation",
  "Transport",
  "Police & Public Safety",
  "Revenue & Taxation",
];

export const CATEGORIES: Category[] = [
  "Service Disruption",
  "Infrastructure Damage",
  "Safety Hazard",
  "Delay in Service",
  "Staff Conduct",
  "Billing & Fees",
  "Facility Quality",
  "Other",
];

export const STATUSES: Status[] = ["Pending", "In Progress", "Resolved", "Rejected"];

export const PRIORITIES: Priority[] = ["Low", "Medium", "High", "Critical"];

export const PRIORITY_RANK: Record<Priority, number> = {
  Low: 0,
  Medium: 1,
  High: 2,
  Critical: 3,
};

export const STORAGE_KEY = "citizenconnect.complaints.v1";
