import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DataTable } from "../components/DataTable.tsx";
import { Panel } from "../components/Facts.tsx";
import { errorText, fieldClass, primaryButtonClass } from "../components/table.ts";
import { useT } from "../i18n.ts";
import { localizedPair } from "../locale.ts";
import { createCity, fetchCities } from "./cities.ts";

export function CitiesPage() {
  const { t } = useT();
  const queryClient = useQueryClient();
  const [nameAr, setNameAr] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [isActive, setIsActive] = useState(true);

  const query = useQuery({
    queryKey: ["admin", "cities"],
    queryFn: ({ signal }) => fetchCities(signal),
  });

  const create = useMutation({
    mutationFn: () => createCity({ nameAr, nameEn, isActive }),
    onSuccess: async () => {
      setNameAr("");
      setNameEn("");
      setIsActive(true);
      await queryClient.invalidateQueries({ queryKey: ["admin", "cities"] });
    },
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    create.mutate();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-text-strong">{t("cities")}</h1>
      <Panel title={t("newCity")}>
        <form onSubmit={onSubmit} className="grid gap-3 md:grid-cols-4">
          <label className="text-sm font-semibold">
            {t("nameAr")}
            <input required value={nameAr} onChange={(event) => setNameAr(event.target.value)} className={fieldClass} />
          </label>
          <label className="text-sm font-semibold">
            {t("nameEn")}
            <input value={nameEn} onChange={(event) => setNameEn(event.target.value)} className={fieldClass} />
          </label>
          <label className="flex items-end gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
            />
            {t("isActive")}
          </label>
          <div className="flex items-end">
            <button type="submit" disabled={create.isPending} className={primaryButtonClass}>
              {t("create")}
            </button>
          </div>
        </form>
        {create.isError ? (
          <p role="alert" className="mt-3 text-sm whitespace-pre-line">
            {errorText(create.error)}
          </p>
        ) : null}
      </Panel>
      <DataTable
        columns={[t("name"), t("nameEn"), t("status")]}
        rows={
          query.data?.map((city) => ({
            id: city.publicId,
            to: `/cities/${city.publicId}`,
            cells: [
              localizedPair(city.nameEn ?? "", city.nameAr),
              city.nameEn || "—",
              city.isActive ? t("active") : t("inactive"),
            ],
          })) ?? []
        }
        isLoading={query.isLoading}
        error={query.isError ? errorText(query.error) : null}
      />
    </div>
  );
}
