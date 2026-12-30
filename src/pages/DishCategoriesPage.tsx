import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DataTable } from "../components/DataTable.tsx";
import { Panel } from "../components/Facts.tsx";
import { errorText, fieldClass, primaryButtonClass, secondaryButtonClass } from "../components/table.ts";
import { useT } from "../i18n.ts";
import {
  createDishCategory,
  fetchDishCategories,
  updateDishCategory,
  type DishCategory,
} from "./catalog.ts";

export function DishCategoriesPage() {
  const { t } = useT();
  const queryClient = useQueryClient();
  const [nameAr, setNameAr] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [editing, setEditing] = useState<DishCategory | null>(null);

  const query = useQuery({
    queryKey: ["dish-categories"],
    queryFn: ({ signal }) => fetchDishCategories(signal),
  });

  const save = useMutation({
    mutationFn: async () => {
      const order = Number(sortOrder);
      if (editing) return updateDishCategory(editing.publicId, { nameAr, sortOrder: order });
      return createDishCategory(nameAr, order);
    },
    onSuccess: async () => {
      setEditing(null);
      setNameAr("");
      setSortOrder("0");
      await queryClient.invalidateQueries({ queryKey: ["dish-categories"] });
    },
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save.mutate();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-text-strong">{t("dishCategories")}</h1>
      <Panel title={editing ? t("edit") : t("newCategory")}>
        <form onSubmit={onSubmit} className="grid gap-3 md:grid-cols-3">
          <label className="text-sm font-semibold">
            {t("nameAr")}
            <input required value={nameAr} onChange={(event) => setNameAr(event.target.value)} className={fieldClass} />
          </label>
          <label className="text-sm font-semibold">
            {t("sortOrder")}
            <input value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} className={fieldClass} />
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
                  setSortOrder("0");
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
        columns={[t("name"), t("sortOrder"), t("edit")]}
        rows={
          query.data?.map((category) => ({
            id: category.publicId,
            cells: [
              category.nameAr,
              category.sortOrder,
              <button
                key={category.publicId}
                type="button"
                className={secondaryButtonClass}
                onClick={() => {
                  setEditing(category);
                  setNameAr(category.nameAr);
                  setSortOrder(String(category.sortOrder));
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
