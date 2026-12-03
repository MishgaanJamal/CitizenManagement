"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CheckCircle2, Copy, Lightbulb, Send } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import RuleNotice from "@/components/RuleNotice";
import { PriorityBadge } from "@/components/Badges";
import { CATEGORIES, DEPARTMENTS } from "@/lib/constants";
import { assignPriority, suggestDepartment } from "@/lib/classifier";
import { createComplaint } from "@/lib/storage";
import type { Category, Complaint, Department } from "@/lib/types";

interface FormState {
  name: string;
  email: string;
  department: Department | "";
  category: Category | "";
  description: string;
}

const EMPTY_FORM: FormState = { name: "", email: "", department: "", category: "", description: "" };
const MIN_DESC = 20;
const MAX_DESC = 2000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Errors = Partial<Record<keyof FormState, string>>;

function validate(f: FormState): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Please enter your full name.";
  if (!EMAIL_RE.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (!f.department) e.department = "Please select a department.";
  if (!f.category) e.category = "Please select a category.";
  const len = f.description.trim().length;
  if (len < MIN_DESC) e.description = `Please describe the issue in at least ${MIN_DESC} characters.`;
  if (len > MAX_DESC) e.description = `Please keep the description under ${MAX_DESC} characters.`;
  return e;
}

export default function SubmitPage() {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState<Complaint | null>(null);
  const [copied, setCopied] = useState(false);

  const suggestion = useMemo(() => suggestDepartment(form.description), [form.description]);
  const priority = useMemo(
    () => assignPriority(form.description, form.category),
    [form.description, form.category],
  );
  const hasText = form.description.trim().length >= 10;

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const onSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate(form);
    setErrors(e);
    if (Object.keys(e).length > 0) {
      document.getElementById(`f-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    const complaint = createComplaint({
      name: form.name,
      email: form.email,
      department: form.department as Department,
      category: form.category as Category,
      description: form.description,
    });
    setSubmitted(complaint);
    setForm(EMPTY_FORM);
    window.scrollTo({ top: 0 });
  };

  const copyId = async () => {
    if (!submitted) return;
    try {
      await navigator.clipboard.writeText(submitted.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable; the ID is visible on screen */
    }
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="card p-8 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-teal-600" aria-hidden />
          <h1 className="mt-4 text-2xl font-semibold text-navy-900">Complaint submitted</h1>
          <p className="mt-2 text-slate-600">
            Thank you, {submitted.name}. Keep this tracking ID to check the status of your complaint.
          </p>
          <div className="mt-6 rounded-lg border-2 border-dashed border-teal-500 bg-teal-50 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Your tracking ID</p>
            <p className="mt-1 font-mono text-3xl font-bold tracking-wider text-navy-900" data-testid="tracking-id">
              {submitted.id}
            </p>
            <button type="button" onClick={copyId} className="btn-outline mt-3">
              <Copy className="h-4 w-4" aria-hidden /> {copied ? "Copied" : "Copy ID"}
            </button>
          </div>
          <dl className="mt-6 grid gap-3 text-left text-sm sm:grid-cols-2">
            <div className="rounded-md bg-slate-50 p-3">
              <dt className="text-slate-500">Department</dt>
              <dd className="font-medium text-navy-900">{submitted.department}</dd>
            </div>
            <div className="rounded-md bg-slate-50 p-3">
              <dt className="text-slate-500">Assigned priority</dt>
              <dd className="mt-0.5">
                <PriorityBadge priority={submitted.priority} />
              </dd>
            </div>
          </dl>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href={`/track?id=${submitted.id}`} className="btn-primary">
              Track this complaint
            </Link>
            <button type="button" className="btn-outline" onClick={() => setSubmitted(null)}>
              Submit another
            </button>
          </div>
        </div>
      </div>
    );
  }

  const descLen = form.description.trim().length;

  return (
    <>
      <PageHeader
        eyebrow="Citizen portal"
        title="Submit a complaint"
        description="Tell us about a problem with a public service. Fields marked * are required."
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <form onSubmit={onSubmit} noValidate className="card space-y-5 p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="f-name" label="Full name *" error={errors.name}>
              <input
                id="f-name"
                className="input"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                autoComplete="name"
                aria-invalid={!!errors.name}
              />
            </Field>
            <Field id="f-email" label="Email address *" error={errors.email}>
              <input
                id="f-email"
                type="email"
                className="input"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                autoComplete="email"
                aria-invalid={!!errors.email}
              />
            </Field>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="f-department" label="Government department *" error={errors.department}>
              <select
                id="f-department"
                className="input"
                value={form.department}
                onChange={(e) => set("department", e.target.value as Department)}
                aria-invalid={!!errors.department}
              >
                <option value="">Select a department</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </Field>
            <Field id="f-category" label="Complaint category *" error={errors.category}>
              <select
                id="f-category"
                className="input"
                value={form.category}
                onChange={(e) => set("category", e.target.value as Category)}
                aria-invalid={!!errors.category}
              >
                <option value="">Select a category</option>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
          </div>

          <Field id="f-description" label="Describe your complaint *" error={errors.description}>
            <textarea
              id="f-description"
              className="input min-h-40"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="What happened, where, and since when? e.g. 'Water leakage from a burst pipe on Main Street for three days.'"
              maxLength={MAX_DESC + 200}
              aria-invalid={!!errors.description}
              aria-describedby="desc-count"
            />
            <p id="desc-count" className={`mt-1 text-xs ${descLen > MAX_DESC ? "text-red-600" : "text-slate-500"}`}>
              {descLen} / {MAX_DESC} characters (minimum {MIN_DESC})
            </p>
          </Field>

          <div className="flex justify-end border-t border-slate-100 pt-5">
            <button type="submit" className="btn-primary">
              <Send className="h-4 w-4" aria-hidden /> Submit complaint
            </button>
          </div>
        </form>

        <aside className="space-y-4" aria-live="polite">
          <div className="card p-5">
            <h2 className="flex items-center gap-2 font-semibold text-navy-900">
              <Lightbulb className="h-4 w-4 text-teal-700" aria-hidden /> Automatic classification
            </h2>
            {!hasText ? (
              <p className="mt-3 text-sm text-slate-500">
                Start describing your complaint to see the suggested department and priority.
              </p>
            ) : (
              <div className="mt-4 space-y-5 text-sm">
                <div>
                  <p className="font-medium text-slate-500">Suggested department</p>
                  {suggestion.department ? (
                    <>
                      <p className="mt-1 font-semibold text-navy-900">{suggestion.department}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Matched keywords: {suggestion.matchedKeywords.map((k) => `"${k}"`).join(", ")}
                      </p>
                      {form.department !== suggestion.department && (
                        <button
                          type="button"
                          className="mt-2 text-xs font-medium text-teal-700 underline underline-offset-2 hover:text-teal-900"
                          onClick={() => set("department", suggestion.department as Department)}
                        >
                          Use this department
                        </button>
                      )}
                    </>
                  ) : (
                    <p className="mt-1 text-slate-600">No department keywords matched. Please choose one yourself.</p>
                  )}
                </div>
                <div>
                  <p className="font-medium text-slate-500">Assigned priority</p>
                  <div className="mt-1">
                    <PriorityBadge priority={priority.priority} />
                  </div>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-600">
                    {priority.reasons.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
          <RuleNotice />
        </aside>
      </div>
    </>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1 text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
