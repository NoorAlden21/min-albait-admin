import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DataTable } from "../components/DataTable.tsx";
import { Panel } from "../components/Facts.tsx";
import { errorText, fieldClass, primaryButtonClass, secondaryButtonClass } from "../components/table.ts";
import { useT } from "../i18n.ts";
import { localizedPair } from "../locale.ts";
import { createCuisine, fetchCuisines, updateCuisine, type Cuisine } from "./catalog.ts";

export function CuisinesPage() {
  const { t } = useT();
  const queryClient = useQueryClient();
  const [nameAr, setNameAr] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [editing, setEditing] = useState<Cuisine | null>(null);

  const query = useQuery({
    queryKey: ["cuisines"],
    queryFn: ({ signal }) => fetchCuisines(signal),
  });

  const save = useMutation({
    mutationFn: async () => {
      if (editing) return updateCuisine(editing.publicId, { nameAr, nameEn });
      return createCuisine(nameAr, nameEn);
    },
    onSuccess: async () => {
      setEditing(null);
      setNameAr("");
      setNameEn("");
      await queryClient.invalidateQueries({ queryKey: ["cuisines"] });
    },
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save.mutate();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-text-strong">{t("cuisines")}</h1>
      <Panel title={editing ? t("edit") : t("newCuisine")}>
        <form onSubmit={onSubmit} className="grid gap-3 md:grid-cols-3">
          <label className="text-sm font-semibold">
            {t("nameAr")}
            <input required value={nameAr} onChange={(event) => setNameAr(event.target.value)} className={fieldClass} />
          </label>
          <label className="text-sm font-semibold">
            {t("nameEn")}
            <input value={nameEn} onChange={(event) => setNameEn(event.target.value)} className={fieldClass} />
          </label>
          <div className="flex items-end gap-2">
            <button type="submit" disabled={save.isPending} className={primaryButtonClass}>
              {editing ? t("save") : t("create")}
            </button>
            {editing ? (
              <button
                type="button"
                className={secondaryButtonClass}
                onClick={() => {
                  setEditing(null);
                  setNameAr("");
                  setNameEn("");
                }}
              >
                {t("cancel")}
              </button>
            ) : null}
          </div>
        </form>
        {save.isError ? (
          <p role="alert" className="mt-3 text-sm whitespace-pre-line">
            {errorText(save.error)}
          </p>
        ) : null}
      </Panel>
      <DataTable
        columns={[t("name"), t("nameEn"), t("edit")]}
        rows={
          query.data?.map((cuisine) => ({
            id: cuisine.publicId,
            cells: [
              localizedPair(cuisine.nameEn ?? "", cuisine.nameAr),
              cuisine.nameEn || "—",
              <button
                key={cuisine.publicId}
                type="button"
                className={secondaryButtonClass}
                onClick={() => {
                  setEditing(cuisine);
                  setNameAr(cuisine.nameAr);
                  setNameEn(cuisine.nameEn ?? "");
                }}
              >
                {t("edit")}
              </button>,
            ],
          })) ?? []
        }
        isLoading={query.isLoading}
        error={query.isError ? errorText(query.error) : null}
      />
    </div>
  );
}
