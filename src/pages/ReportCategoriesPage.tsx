import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DataTable } from "../components/DataTable.tsx";
import { Panel } from "../components/Facts.tsx";
import { errorText, fieldClass, primaryButtonClass, secondaryButtonClass } from "../components/table.ts";
import { useT } from "../i18n.ts";
import {
  createReportCategory,
  fetchReportCategories,
  updateReportCategory,
  type ReportCategory,
} from "./reports.ts";

export function ReportCategoriesPage() {
  const { t } = useT();
  const queryClient = useQueryClient();
  const [nameAr, setNameAr] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [editing, setEditing] = useState<ReportCategory | null>(null);

  const query = useQuery({
    queryKey: ["admin", "report-categories"],
    queryFn: ({ signal }) => fetchReportCategories(signal),
  });

  const save = useMutation({
    mutationFn: async () => {
      const input = { nameAr, sortOrder: Number(sortOrder), isActive };
      if (editing) return updateReportCategory(editing.publicId, input);
      return createReportCategory(input);
    },
    onSuccess: async () => {
      setEditing(null);
      setNameAr("");
      setSortOrder("0");
      setIsActive(true);
      await queryClient.invalidateQueries({ queryKey: ["admin", "report-categories"] });
    },
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save.mutate();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-text-strong">{t("reportCategories")}</h1>
      <Panel title={editing ? t("edit") : t("newReportCategory")}>
        <form onSubmit={onSubmit} className="grid gap-3 md:grid-cols-4">
          <label className="text-sm font-semibold">
            {t("nameAr")}
            <input required value={nameAr} onChange={(event) => setNameAr(event.target.value)} className={fieldClass} />
          </label>
          <label className="text-sm font-semibold">
            {t("sortOrder")}
            <input value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} className={fieldClass} />
          </label>
          <label className="flex items-end gap-2 text-sm font-semibold">
            <input type="checkbox" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} />
            {t("isActive")}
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
                  setIsActive(true);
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
        columns={[t("name"), t("sortOrder"), t("status"), t("edit")]}
        rows={
          query.data?.map((category) => ({
            id: category.publicId,
            cells: [
              category.nameAr,
              category.sortOrder,
              category.isActive ? t("active") : t("inactive"),
              <button
                key={category.publicId}
                type="button"
                className={secondaryButtonClass}
                onClick={() => {
                  setEditing(category);
                  setNameAr(category.nameAr);
                  setSortOrder(String(category.sortOrder));
                  setIsActive(category.isActive);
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
