"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import { logout } from "@/lib/api";

const navigation = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/dashboard/leads", label: "Leads" },
  { href: "/dashboard/tasks", label: "Tasks" },
  { href: "/dashboard/pipeline", label: "Pipeline" },
  { href: "/dashboard/team", label: "Team" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    try {
      setIsLoggingOut(true);
      await logout();
      router.push("/login");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <aside className="panel hidden w-72 shrink-0 rounded-[2rem] p-6 lg:flex lg:flex-col">
      <div>
        <p className="text-sm uppercase tracking-[0.32em] text-[var(--muted)]">Sales CRM</p>
        <h2
          className="mt-4 text-3xl font-semibold"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Oslo Growth system
        </h2>
        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
          A JWT-protected multi-tenant CRM foundation with a modern dashboard experience.
        </p>
      </div>

      <nav className="mt-10 space-y-2">
        {navigation.map((item) => {
          const active =
            pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "block rounded-2xl px-4 py-3 text-sm font-medium transition",
                active
                  ? "bg-[var(--primary)] text-white shadow-[0_10px_30px_rgba(15,123,108,0.24)]"
                  : "bg-white/55 text-[var(--ink)] hover:bg-white/80",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={handleLogout}
        disabled={isLoggingOut}
        className="mt-4 rounded-2xl border border-[var(--border)] bg-white/70 px-4 py-3 text-left text-sm font-medium text-[var(--ink)] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoggingOut ? "Logging out..." : "Log out"}
      </button>

      {/* <div className="mt-auto rounded-[1.75rem] bg-[rgba(23,50,33,0.95)] p-5 text-white">
        <p className="text-xs uppercase tracking-[0.28em] text-white/60">Security</p>
        <ul className="mt-4 space-y-3 text-sm text-white/80">
          <li>JWT signed by NestJS</li>
          <li>Tenant extracted in middleware</li>
          <li>Protected CRM routes</li>
          <li>HTTP-only session cookie</li>
        </ul>
      </div> */}
    </aside>
  );
}
