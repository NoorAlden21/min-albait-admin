import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export function BackLink({ to, children, className = "" }: { to: string; children: ReactNode; className?: string }) {
  return (
    <Link
      to={to}
      className={`inline-flex w-fit items-center gap-1.5 self-start justify-self-start rounded-control border border-border bg-surface px-2.5 py-1.5 text-sm font-semibold text-text hover:border-brand hover:bg-tint hover:text-brand ${className}`}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="shrink-0 rtl:rotate-180"
      >
        <path d="M15 6l-6 6 6 6" />
      </svg>
      {children}
    </Link>
  );
}
