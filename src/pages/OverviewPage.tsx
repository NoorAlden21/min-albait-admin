import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { errorText } from "../components/table.ts";
import { useT } from "../i18n.ts";
import { fetchKitchens } from "./kitchens.ts";
import { fetchReports } from "./reports.ts";
import { fetchTopups } from "./wallet.ts";

export function OverviewPage() {
  const { t } = useT();
  const kitchens = useQuery({
    queryKey: ["admin", "kitchens", { status: "pending" }],
    queryFn: ({ signal }) => fetchKitchens({ status: "pending" }, signal),
  });
  const topups = useQuery({
    queryKey: ["admin", "topups", "pending"],
    queryFn: ({ signal }) => fetchTopups(undefined, signal),
  });
  const reports = useQuery({
    queryKey: ["admin", "reports", "open"],
    queryFn: ({ signal }) => fetchReports("open", signal),
  });

  const error = kitchens.error ?? topups.error ?? reports.error;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-text-strong">{t("overviewTitle")}</h1>
      <p className="text-muted">{t("overviewBody")}</p>
      {error ? (
        <p role="alert" className="text-sm whitespace-pre-line">
          {errorText(error)}
        </p>
      ) : null}
      <div className="grid gap-4 md:grid-cols-3">
        <QueueCard
          to="/kitchens?status=pending"
          label={t("pendingKitchens")}
          value={kitchens.data?.length}
          loading={kitchens.isLoading}
        />
        <QueueCard
          to="/topups"
          label={t("pendingTopups")}
          value={topups.data?.length}
          loading={topups.isLoading}
        />
        <QueueCard
          to="/reports"
          label={t("openReports")}
          value={reports.data?.length}
          loading={reports.isLoading}
        />
      </div>
    </div>
  );
}

function QueueCard({
  to,
  label,
  value,
  loading,
}: {
  to: string;
  label: string;
  value: number | undefined;
  loading: boolean;
}) {
  const { t } = useT();
  return (
    <Link to={to} className="rounded-card border border-border bg-surface p-5 hover:bg-tint">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-2xl font-bold text-text-strong">{loading ? t("loading") : (value ?? "—")}</p>
    </Link>
  );
}
