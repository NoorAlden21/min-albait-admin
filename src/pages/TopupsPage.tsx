import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { DataTable } from "../components/DataTable.tsx";
import { Ltr } from "../components/Facts.tsx";
import { cellText, errorText, fieldClass, listedAt } from "../components/table.ts";
import { choice } from "../copy.ts";
import { useT } from "../i18n.ts";
import { fetchTopups } from "./wallet.ts";

export function TopupsPage() {
  const { t } = useT();
  const [status, setStatus] = useState("pending");
  const query = useQuery({
    queryKey: ["admin", "topups", status],
    queryFn: ({ signal }) => fetchTopups(status === "pending" ? undefined : status, signal),
  });

  return (
    <DataTable
      title={t("topups")}
      filters={
        <label className="block max-w-xs text-sm font-semibold">
          {t("status")}
          <select value={status} onChange={(event) => setStatus(event.target.value)} className={fieldClass}>
            <option value="pending">{choice("pending")}</option>
            <option value="confirmed">{choice("confirmed")}</option>
            <option value="rejected">{choice("rejected")}</option>
          </select>
        </label>
      }
      columns={[t("kitchen"), t("reference"), t("method"), t("amount"), t("status"), t("created")]}
      rows={
        query.data?.map((topup) => ({
          id: topup.publicId,
          to: `/topups/${topup.publicId}`,
          cells: [
            topup.kitchen?.nameAr ?? "—",
            topup.reference ? <Ltr key={topup.publicId}>{topup.reference}</Ltr> : "—",
            topup.methodNameAr || topup.method,
            cellText(topup.amount),
            choice(topup.status),
            listedAt(topup.createdAt),
          ],
        })) ?? []
      }
      isLoading={query.isLoading}
      error={query.isError ? errorText(query.error) : null}
    />
  );
}
