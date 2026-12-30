import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { emptyToUndefined } from "../api/parse.ts";
import { DataTable } from "../components/DataTable.tsx";
import { cellText, errorText, fieldClass, secondaryButtonClass } from "../components/table.ts";
import { choice } from "../copy.ts";
import { useT } from "../i18n.ts";
import { localizedPair } from "../locale.ts";
import { fetchCities } from "./cities.ts";
import { fetchKitchens, type KitchenFilters } from "./kitchens.ts";

const STATUSES = ["", "pending", "under_review", "approved", "suspended", "rejected"] as const;

export function KitchensPage() {
  const { t } = useT();
  const [params] = useSearchParams();
  const initialStatus = params.get("status") ?? "";
  const [draft, setDraft] = useState({ status: initialStatus, cityId: "", q: "" });
  const [filters, setFilters] = useState<KitchenFilters>({
    status: initialStatus || undefined,
  });

  const cities = useQuery({
    queryKey: ["admin", "cities"],
    queryFn: ({ signal }) => fetchCities(signal),
  });

  const query = useQuery({
    queryKey: ["admin", "kitchens", filters],
    queryFn: ({ signal }) => fetchKitchens(filters, signal),
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFilters({
      status: emptyToUndefined(draft.status),
      cityId: emptyToUndefined(draft.cityId),
      q: emptyToUndefined(draft.q),
    });
  }

  const rows =
    query.data?.map((kitchen) => ({
      id: kitchen.publicId,
      to: `/kitchens/${kitchen.publicId}`,
      cells: [
        kitchen.nameAr,
        choice(kitchen.status),
        kitchen.city ? localizedPair(kitchen.city.nameEn ?? "", kitchen.city.nameAr) : "—",
        kitchen.owner?.name || kitchen.owner?.phone || "—",
        kitchen.isOpenNow ? t("yes") : t("no"),
        cellText(kitchen.ordersCount),
      ],
    })) ?? [];

  return (
    <DataTable
      title={t("kitchens")}
      filters={
        <form onSubmit={onSubmit} className="grid gap-3 md:grid-cols-4">
          <label className="text-sm font-semibold">
            {t("search")}
            <input
              value={draft.q}
              onChange={(event) => setDraft((current) => ({ ...current, q: event.target.value }))}
              className={fieldClass}
            />
          </label>
          <label className="text-sm font-semibold">
            {t("status")}
            <select
              value={draft.status}
              onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value }))}
              className={fieldClass}
            >
              {STATUSES.map((status) => (
                <option key={status || "all"} value={status}>
                  {status ? choice(status) : t("all")}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold">
            {t("city")}
            <select
              value={draft.cityId}
              onChange={(event) => setDraft((current) => ({ ...current, cityId: event.target.value }))}
              className={fieldClass}
            >
              <option value="">{t("all")}</option>
              {cities.data?.map((city) => (
                <option key={city.publicId} value={city.publicId}>
                  {localizedPair(city.nameEn ?? "", city.nameAr)}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end gap-2">
            <button type="submit" className={secondaryButtonClass}>
              {t("search")}
            </button>
            <button
              type="button"
              className={secondaryButtonClass}
              onClick={() => {
                setDraft({ status: "", cityId: "", q: "" });
                setFilters({});
              }}
            >
              {t("clear")}
            </button>
          </div>
        </form>
      }
      columns={[t("name"), t("status"), t("city"), t("owner"), t("openNow"), t("ordersCount")]}
      rows={rows}
      isLoading={query.isLoading}
      error={query.isError ? errorText(query.error) : null}
    />
  );
}
