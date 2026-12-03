import type { Category, Complaint, Department, Status, StatusEvent } from "./types.ts";
import { assignPriority, suggestDepartment } from "./classifier.ts";

interface Seed {
  id: string;
  name: string;
  department: Department;
  category: Category;
  description: string;
  status: Status;
  daysAgo: number;
  note?: string;
}

// Ten fictional complaints. Names and emails are invented; example.com is a reserved demo domain.
const SEEDS: Seed[] = [
  {
    id: "CC-2026-WTR4K2",
    name: "Amina Yusuf",
    department: "Municipal Services",
    category: "Service Disruption",
    description:
      "There has been no water supply in Block C of Green Avenue for several days. Elderly residents are carrying water from the next street.",
    status: "In Progress",
    daysAgo: 6,
    note: "Pumping station valve fault identified. Repair crew scheduled.",
  },
  {
    id: "CC-2026-PWR7M3",
    name: "Daniel Okafor",
    department: "Electricity",
    category: "Safety Hazard",
    description:
      "A live wire is hanging from the electric pole outside House 14, Lake Road, and it was sparking during last night's rain. Children walk past it to school.",
    status: "In Progress",
    daysAgo: 1,
    note: "Area cordoned off. Line crew dispatched.",
  },
  {
    id: "CC-2026-HLT2P8",
    name: "Sara Malik",
    department: "Health",
    category: "Facility Quality",
    description:
      "The district hospital outpatient wing has broken ceiling fans and patients wait for hours in extreme heat. Drinking water coolers are also not working.",
    status: "Pending",
    daysAgo: 3,
  },
  {
    id: "CC-2026-EDU5R9",
    name: "Michael Chen",
    department: "Education",
    category: "Infrastructure Damage",
    description:
      "The roof of Classroom 4 at Riverside Primary School is damaged and leaks whenever it rains. Students are moved into the corridor.",
    status: "Resolved",
    daysAgo: 21,
    note: "Roof repaired by Public Works on schedule. Principal confirmed completion.",
  },
  {
    id: "CC-2026-SAN3T6",
    name: "Fatima Rahman",
    department: "Sanitation",
    category: "Delay in Service",
    description:
      "Garbage has not been collected on Market Street for two weeks. Bins are overflowing and there is a foul smell across the area.",
    status: "Pending",
    daysAgo: 2,
  },
  {
    id: "CC-2026-TRN8B4",
    name: "James Wilson",
    department: "Transport",
    category: "Service Disruption",
    description:
      "The traffic signal at the Central Square junction has not been working since Monday, causing long queues during rush hour.",
    status: "Resolved",
    daysAgo: 10,
    note: "Controller board replaced. Signal timing verified.",
  },
  {
    id: "CC-2026-SAN6H2",
    name: "Priya Sharma",
    department: "Sanitation",
    category: "Safety Hazard",
    description:
      "Sewage is overflowing onto the street near Hill View Apartments after a sewer line blocked. The area is unsafe and children play nearby.",
    status: "In Progress",
    daysAgo: 4,
    note: "Jetting machine assigned for tomorrow morning.",
  },
  {
    id: "CC-2026-REV9D7",
    name: "Omar Haddad",
    department: "Revenue & Taxation",
    category: "Billing & Fees",
    description:
      "My property tax assessment shows the wrong plot area, so I was charged double. I have submitted documents but the refund is still pending.",
    status: "Pending",
    daysAgo: 8,
  },
  {
    id: "CC-2026-MUN2S5",
    name: "Grace Mensah",
    department: "Municipal Services",
    category: "Infrastructure Damage",
    description:
      "Three street lights on Park Lane are not working, making the road dark at night.",
    status: "Rejected",
    daysAgo: 15,
    note: "Duplicate of an existing work order. Citizen informed of the original reference.",
  },
  {
    id: "CC-2026-PLC4F8",
    name: "Lucas Ferreira",
    department: "Police & Public Safety",
    category: "Other",
    description:
      "Repeated vandalism of the community park benches and walls on weekends. Requesting more patrols in the evening.",
    status: "Pending",
    daysAgo: 5,
  },
];

function isoDaysAgo(now: Date, days: number, hourOffset = 0): string {
  return new Date(now.getTime() - days * 86_400_000 + hourOffset * 3_600_000).toISOString();
}

export function buildSampleComplaints(now = new Date()): Complaint[] {
  return SEEDS.map((s) => {
    const createdAt = isoDaysAgo(now, s.daysAgo);
    const { priority, reasons } = assignPriority(s.description, s.category);
    const history: StatusEvent[] = [{ status: "Pending", at: createdAt, comment: "Complaint received" }];
    if (s.status !== "Pending") {
      if (s.status === "Resolved") {
        history.push({ status: "In Progress", at: isoDaysAgo(now, s.daysAgo, 20) });
      }
      history.push({
        status: s.status,
        at: isoDaysAgo(now, Math.max(s.daysAgo - 2, 0), s.daysAgo < 2 ? 4 : 0),
        comment: s.note,
      });
    }
    const updatedAt = history[history.length - 1].at;
    return {
      id: s.id,
      name: s.name,
      email: `${s.name.split(" ")[0].toLowerCase()}@example.com`,
      department: s.department,
      suggestedDepartment: suggestDepartment(s.description).department,
      category: s.category,
      description: s.description,
      priority,
      priorityReasons: reasons,
      status: s.status,
      createdAt,
      updatedAt,
      notes: s.note ? [{ id: `${s.id}-n1`, text: s.note, createdAt: updatedAt }] : [],
      history,
      isSample: true,
    };
  });
}
