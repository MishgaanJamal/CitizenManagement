import Link from "next/link";
import { ArrowRight, BookOpenCheck, ClipboardList, FilePlus2, LayoutDashboard, Search, ShieldCheck } from "lucide-react";

const ACTIONS = [
  {
    href: "/submit",
    title: "Submit a complaint",
    text: "Report a problem with a public service. You will receive a tracking ID straight away.",
    Icon: FilePlus2,
  },
  {
    href: "/track",
    title: "Track a complaint",
    text: "Enter your tracking ID to see the department, priority and current status.",
    Icon: Search,
  },
  {
    href: "/admin",
    title: "Administrator dashboard",
    text: "Monitor complaint volumes, update statuses and add notes for follow-up.",
    Icon: LayoutDashboard,
  },
];

const STEPS = [
  { title: "Citizen submits", text: "Name, email, department, category and a description of the issue." },
  { title: "Rules classify", text: "Keyword rules suggest a department and assign Low, Medium, High or Critical priority." },
  { title: "Admins act", text: "Administrators review, update the status and record notes on progress." },
  { title: "Citizen tracks", text: "The tracking ID shows the latest status and update history at any time." },
];

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="overflow-hidden rounded-xl bg-navy-900 text-white">
        <div className="grid gap-8 p-8 sm:p-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-navy-800 px-3 py-1 text-xs font-medium text-teal-100">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> Citizen Service Management Portal
            </p>
            <h1 className="mt-4 text-3xl font-semibold leading-tight sm:text-4xl">
              Report public service issues and follow them through to resolution.
            </h1>
            <p className="mt-4 max-w-xl text-navy-100">
              CitizenConnect routes complaints to the right department, prioritises urgent issues with transparent
              rules, and lets you check progress with a single tracking ID.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/submit" className="btn bg-teal-500 text-navy-950 hover:bg-teal-100">
                Submit a complaint <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/track" className="btn border border-navy-500 text-white hover:bg-navy-800">
                Track a complaint
              </Link>
            </div>
          </div>
          <div className="rounded-lg border border-navy-700 bg-navy-800/60 p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-teal-100">
              <BookOpenCheck className="h-4 w-4" aria-hidden /> Transparent decisions
            </p>
            <p className="mt-2 text-sm text-navy-100">
              Department suggestions and priorities come from <strong className="text-white">predefined rules</strong>,
              not AI. Every result lists the rule that produced it.
            </p>
            <Link href="/rules" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-teal-100 hover:text-white">
              Read the rules <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {ACTIONS.map(({ href, title, text, Icon }) => (
          <Link key={href} href={href} className="card group p-6 transition-colors hover:border-teal-500">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-teal-50 text-teal-700">
              <Icon className="h-5 w-5" aria-hidden />
            </span>
            <h2 className="mt-4 font-semibold text-navy-900">{title}</h2>
            <p className="mt-1 text-sm text-slate-600">{text}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-teal-700 group-hover:text-teal-800">
              Open <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </span>
          </Link>
        ))}
      </section>

      <section className="card p-6 sm:p-8">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-navy-900">
          <ClipboardList className="h-5 w-5 text-teal-700" aria-hidden /> How it works
        </h2>
        <ol className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-900 text-sm font-semibold text-white">
                {i + 1}
              </span>
              <h3 className="mt-3 font-medium text-navy-900">{s.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
