export type Department =
  | "Municipal Services"
  | "Electricity"
  | "Health"
  | "Education"
  | "Sanitation"
  | "Transport"
  | "Police & Public Safety"
  | "Revenue & Taxation";

export type Category =
  | "Service Disruption"
  | "Infrastructure Damage"
  | "Safety Hazard"
  | "Delay in Service"
  | "Staff Conduct"
  | "Billing & Fees"
  | "Facility Quality"
  | "Other";

export type Status = "Pending" | "In Progress" | "Resolved" | "Rejected";

export type Priority = "Low" | "Medium" | "High" | "Critical";

export interface AdminNote {
  id: string;
  text: string;
  createdAt: string; // ISO date
}

export interface StatusEvent {
  status: Status;
  at: string; // ISO date
  comment?: string;
}

export interface Complaint {
  id: string; // tracking ID, e.g. CC-2026-7K3M9Q
  name: string;
  email: string;
  department: Department; // department chosen by the citizen
  suggestedDepartment: Department | null; // rule-based suggestion at submission time
  category: Category;
  description: string;
  priority: Priority;
  priorityReasons: string[]; // which predefined rules fired
  status: Status;
  createdAt: string;
  updatedAt: string;
  notes: AdminNote[];
  history: StatusEvent[];
  isSample?: boolean;
}
