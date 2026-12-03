# CitizenConnect: Citizen Service Management Portal

A training demonstration of a government complaint management portal. Citizens submit complaints and get a tracking ID. Administrators view, filter, prioritise and resolve the complaints.

> **Demonstration only.** Data is stored in the browser's `localStorage`, the admin area has no login, and all sample data is fictional. A production system would need authentication and a server-side database.

## Features

| Area | What it does |
|---|---|
| **Submit** (`/submit`) | Name, email, department, category and description, with validation. Shows the rule-based classification live as you type and returns a unique tracking ID (`CC-YYYY-XXXXXX`). |
| **Track** (`/track`) | Look up a complaint by tracking ID: details, department, submission date, status, priority and status history. Internal admin notes are not shown. |
| **Rules** (`/rules`) | Lists every classification rule. The page is generated from the same rule definitions the app uses, so it is always accurate. |
| **Dashboard** (`/admin`) | Total, pending, in-progress, resolved and high-priority counts. Charts of complaints by department and by status. Open urgent complaints. Buttons to load sample data and clear demo data. |
| **Manage** (`/admin/complaints`) | Search, filter by department, priority and status, sort, and change status inline. |
| **Details** (`/admin/complaints/[id]`) | Full details, status updates with a message visible to the citizen, internal administrative notes and a timeline. |

## Rule-based classification (not AI)

All classification logic is in [`lib/classifier.ts`](lib/classifier.ts). It uses plain keyword lists and if/then rules. No AI model, external API or API key is involved, and the same text always gives the same result.

- **Department suggestion:** each matching keyword gives its department one point, and the highest score is suggested. Examples: *water leakage or shortage* → Municipal Services, *power outage* → Electricity, *hospital* → Health, *school* → Education, *garbage or waste collection* → Sanitation. The citizen still makes the final choice.
- **Priority:** starts at **Low**. It is raised to **Medium**, **High** or **Critical** when keywords from that level appear (for example "live wire" or "gas leak" → Critical, "no water" or "for days" → High, "broken" → Medium). Some categories set a minimum: Safety Hazard is at least High. Each complaint stores the list of rules that fired.

## Tech stack

Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · Recharts · Lucide React · localStorage

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
```

Then open **Dashboard → Load sample data** to add 10 fictional complaints. Sample tracking IDs include `CC-2026-PWR7M3` and `CC-2026-WTR4K2`.

| Script | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build (includes type checking) |
| `npm start` | Serve the production build |
| `npm run typecheck` | TypeScript check only |
| `npm test` | Unit tests for the classification rules and sample data (Node's built-in test runner) |

## Project structure

```
app/
  page.tsx                     Home
  submit/page.tsx              Citizen complaint form
  track/                       Complaint tracking
  rules/page.tsx               Rule transparency page
  admin/page.tsx               Dashboard
  admin/complaints/page.tsx    Complaint list and filters
  admin/complaints/[id]/       Complaint detail, status, notes
components/                    Navbar, badges, charts, stat cards, ...
lib/
  classifier.ts                Predefined classification rules
  storage.ts                   localStorage persistence and React hook
  sampleData.ts                10 fictional complaints
  types.ts, constants.ts       Shared types and lists
tests/rules.test.ts            Rule tests
```

## Deploy (GitHub and Vercel)

1. Create an empty repository on GitHub, then push:
   ```bash
   git remote add origin https://github.com/<your-account>/citizenconnect.git
   git branch -M main
   git push -u origin main
   ```
2. On [vercel.com](https://vercel.com), choose **Add New → Project** and import the repository.
3. Keep the detected defaults (Framework: **Next.js**, Build: `npm run build`). No environment variables are needed.
4. Click **Deploy**. Every later push to `main` redeploys automatically.

Because data lives in each visitor's browser, every person who opens the deployed site sees their own separate data.
