import { useT } from "../i18n.ts";

export function PlaceholderPage({ title }: { title: string }) {
  const { t } = useT();
  return (
    <section className="rounded-card border border-border bg-surface p-6">
      <h1 className="text-2xl font-bold text-text-strong">{title}</h1>
      <p className="mt-2 text-muted">{t("notBuilt")}</p>
    </section>
  );
}
