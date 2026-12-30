import type { ReactNode } from "react";

export function Facts({ children }: { children: ReactNode }) {
  return (
    <section className="rounded-card border border-border bg-surface p-5">
      <dl className="grid gap-4 sm:grid-cols-2">{children}</dl>
    </section>
  );
}

export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-sm text-text-strong">{children}</dd>
    </div>
  );
}

export function Panel({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="rounded-card border border-border bg-surface p-5">
      {title ? <h2 className="text-base font-semibold text-text-strong">{title}</h2> : null}
      <div className={title ? "mt-4" : undefined}>{children}</div>
    </section>
  );
}

export function Ltr({ children }: { children: ReactNode }) {
  return <bdi dir="ltr">{children}</bdi>;
}
