import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { DataTable } from "../components/DataTable.tsx";
import { Ltr } from "../components/Facts.tsx";
import { errorText, fieldClass, listedAt } from "../components/table.ts";
import { choice } from "../copy.ts";
import { useT } from "../i18n.ts";
import { fetchReports } from "./reports.ts";

export function ReportsPage() {
  const { t } = useT();
  const [status, setStatus] = useState("");
  const query = useQuery({
    queryKey: ["admin", "reports", status],
    queryFn: ({ signal }) => fetchReports(status || undefined, signal),
  });

  return (
    <DataTable
      title={t("reports")}
      filters={
        <label className="block max-w-xs text-sm font-semibold">
          {t("status")}
          <select value={status} onChange={(event) => setStatus(event.target.value)} className={fieldClass}>
            <option value="">{t("all")}</option>
            <option value="open">{choice("open")}</option>
            <option value="investigating">{choice("investigating")}</option>
            <option value="resolved">{choice("resolved")}</option>
            <option value="rejected">{choice("rejected")}</option>
          </select>
        </label>
      }
      columns={[t("orderNumber"), t("category"), t("customer"), t("status"), t("created")]}
      rows={
        query.data?.map((report) => ({
          id: report.publicId,
          to: `/reports/${report.publicId}`,
          cells: [
            report.orderNumber ? <Ltr key={report.publicId}>{report.orderNumber}</Ltr> : "—",
            report.category ?? "—",
            report.customer?.name || report.customer?.phone || "—",
            choice(report.status),
            listedAt(report.createdAt),
          ],
        })) ?? []
      }
      isLoading={query.isLoading}
      error={query.isError ? errorText(query.error) : null}
    />
  );
}
