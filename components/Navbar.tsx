"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Landmark, Menu, X } from "lucide-react";

const PUBLIC_LINKS = [
  { href: "/", label: "Home" },
  { href: "/submit", label: "Submit Complaint" },
  { href: "/track", label: "Track Complaint" },
  { href: "/rules", label: "How Rules Work" },
];

const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/complaints", label: "Manage Complaints" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" || href === "/admin" ? pathname === href : pathname.startsWith(href);

  const linkClass = (href: string) =>
    `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
      isActive(href) ? "bg-navy-700 text-white" : "text-navy-100 hover:bg-navy-800 hover:text-white"
    }`;

  return (
    <header className="bg-navy-900 text-white">
      <div className="h-1 bg-teal-500" />
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-teal-600">
            <Landmark className="h-5 w-5" aria-hidden />
          </span>
          <span className="leading-tight">
            <span className="block text-base font-semibold">CitizenConnect</span>
            <span className="block text-[11px] text-navy-200">Citizen Service Management Portal</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {PUBLIC_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass(l.href)}>
              {l.label}
            </Link>
          ))}
          <span className="mx-2 h-6 w-px bg-navy-700" aria-hidden />
          <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-teal-100">Admin</span>
          {ADMIN_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass(l.href)}>
              {l.label}
            </Link>
          ))}
        </div>

        <button
          type="button"
          className="rounded-md p-2 text-navy-100 hover:bg-navy-800 lg:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-navy-800 px-4 pb-4 lg:hidden">
          <p className="mt-3 mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-navy-300">Citizens</p>
          {PUBLIC_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`block ${linkClass(l.href)}`} onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          <p className="mt-3 mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-navy-300">Administrators</p>
          {ADMIN_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`block ${linkClass(l.href)}`} onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
