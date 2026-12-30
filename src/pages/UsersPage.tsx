import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { DataTable } from "../components/DataTable.tsx";
import { Ltr } from "../components/Facts.tsx";
import { cellText, errorText, fieldClass, listedAt, secondaryButtonClass } from "../components/table.ts";
import { choice } from "../copy.ts";
import { useT } from "../i18n.ts";
import { emptyToUndefined } from "../api/parse.ts";
import { fetchUsers, type UserFilters } from "./users.ts";

const ROLES = ["", "customer", "cook", "driver", "support", "admin"] as const;

export function UsersPage() {
  const { t } = useT();
  const [draft, setDraft] = useState({ role: "", phone: "", q: "", isActive: "" });
  const [filters, setFilters] = useState<UserFilters>({});

  const query = useQuery({
    queryKey: ["admin", "users", filters],
    queryFn: ({ signal }) => fetchUsers(filters, signal),
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFilters({
      role: emptyToUndefined(draft.role),
      phone: emptyToUndefined(draft.phone),
      q: emptyToUndefined(draft.q),
      isActive: emptyToUndefined(draft.isActive),
    });
  }

  const rows =
    query.data?.map((user) => ({
      id: user.publicId,
      to: `/users/${user.publicId}`,
      cells: [
        cellText(user.name) === "—" ? <Ltr key={user.publicId}>{user.phone}</Ltr> : user.name,
        <Ltr key={`${user.publicId}-phone`}>{user.phone}</Ltr>,
        user.roles.map((role) => choice(role)).join("، "),
        user.isActive ? t("active") : t("banned"),
        user.kitchen ? user.kitchen.nameAr : t("noKitchen"),
        listedAt(user.createdAt),
      ],
    })) ?? [];

  return (
    <DataTable
      title={t("users")}
      filters={
        <form onSubmit={onSubmit} className="grid gap-3 md:grid-cols-5">
          <label className="text-sm font-semibold">
            {t("search")}
            <input
              value={draft.q}
              onChange={(event) => setDraft((current) => ({ ...current, q: event.target.value }))}
              className={fieldClass}
            />
          </label>
          <label className="text-sm font-semibold">
            {t("phone")}
            <input
              value={draft.phone}
              onChange={(event) => setDraft((current) => ({ ...current, phone: event.target.value }))}
              className={fieldClass}
            />
          </label>
          <label className="text-sm font-semibold">
            {t("role")}
            <select
              value={draft.role}
              onChange={(event) => setDraft((current) => ({ ...current, role: event.target.value }))}
              className={fieldClass}
            >
              {ROLES.map((role) => (
                <option key={role || "all"} value={role}>
                  {role ? choice(role) : t("all")}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold">
            {t("status")}
            <select
              value={draft.isActive}
              onChange={(event) => setDraft((current) => ({ ...current, isActive: event.target.value }))}
              className={fieldClass}
            >
              <option value="">{t("all")}</option>
              <option value="1">{t("active")}</option>
              <option value="0">{t("banned")}</option>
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
                setDraft({ role: "", phone: "", q: "", isActive: "" });
                setFilters({});
              }}
            >
              {t("clear")}
            </button>
          </div>
        </form>
      }
      columns={[t("name"), t("phone"), t("roles"), t("status"), t("kitchen"), t("created")]}
      rows={rows}
      isLoading={query.isLoading}
      error={query.isError ? errorText(query.error) : null}
    />
  );
}
