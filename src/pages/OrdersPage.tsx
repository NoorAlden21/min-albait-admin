import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { emptyToUndefined } from "../api/parse.ts";
import { DataTable } from "../components/DataTable.tsx";
import { Ltr } from "../components/Facts.tsx";
import { errorText, fieldClass, listedAt, secondaryButtonClass } from "../components/table.ts";
import { choice } from "../copy.ts";
import { useT } from "../i18n.ts";
import { fetchOrders, type OrderFilters } from "./orders.ts";

const STATUSES = [
  "",
  "placed",
  "accepted",
  "rejected",
  "preparing",
  "ready_for_pickup",
  "picked_up",
  "delivered",
  "cancelled",
  "failed",
] as const;

export function OrdersPage() {
  const { t } = useT();
  const [draft, setDraft] = useState({
    status: "",
    orderType: "",
    deliveryStatus: "",
    deliveryMode: "",
    from: "",
    to: "",
    q: "",
  });
  const [filters, setFilters] = useState<OrderFilters>({});

  const query = useQuery({
    queryKey: ["admin", "orders", filters],
    queryFn: ({ signal }) => fetchOrders(filters, signal),
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFilters({
      status: emptyToUndefined(draft.status),
      orderType: emptyToUndefined(draft.orderType),
      deliveryStatus: emptyToUndefined(draft.deliveryStatus),
      deliveryMode: emptyToUndefined(draft.deliveryMode),
      from: emptyToUndefined(draft.from),
      to: emptyToUndefined(draft.to),
      q: emptyToUndefined(draft.q),
    });
  }

  const rows =
    query.data?.map((order) => ({
      id: order.publicId,
      to: `/orders/${order.publicId}`,
      cells: [
        <Ltr key={order.publicId}>{order.orderNumber}</Ltr>,
        choice(order.status),
        order.kitchen?.nameAr ?? "—",
        order.customer?.name || order.customer?.phone || "—",
        order.total,
        choice(order.deliveryMode),
        listedAt(order.placedAt),
      ],
    })) ?? [];

  return (
    <DataTable
      title={t("orders")}
      filters={
        <form onSubmit={onSubmit} className="grid gap-3 md:grid-cols-4">
          <label className="text-sm font-semibold">
            {t("orderNumber")}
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
            {t("orderType")}
            <select
              value={draft.orderType}
              onChange={(event) => setDraft((current) => ({ ...current, orderType: event.target.value }))}
              className={fieldClass}
            >
              <option value="">{t("all")}</option>
              <option value="ready_now">{choice("ready_now")}</option>
              <option value="scheduled">{choice("scheduled")}</option>
            </select>
          </label>
          <label className="text-sm font-semibold">
            {t("deliveryMode")}
            <select
              value={draft.deliveryMode}
              onChange={(event) =>
                setDraft((current) => ({ ...current, deliveryMode: event.target.value }))
              }
              className={fieldClass}
            >
              <option value="">{t("all")}</option>
              <option value="kitchen">{choice("kitchen")}</option>
              <option value="platform">{choice("platform")}</option>
            </select>
          </label>
          <label className="text-sm font-semibold">
            {t("deliveryStatus")}
            <select
              value={draft.deliveryStatus}
              onChange={(event) =>
                setDraft((current) => ({ ...current, deliveryStatus: event.target.value }))
              }
              className={fieldClass}
            >
              <option value="">{t("all")}</option>
              <option value="unassigned">{choice("unassigned")}</option>
              <option value="assigned">{choice("assigned")}</option>
              <option value="at_kitchen">{choice("at_kitchen")}</option>
              <option value="picked_up">{choice("picked_up")}</option>
              <option value="delivered">{choice("delivered")}</option>
              <option value="failed">{choice("failed")}</option>
            </select>
          </label>
          <label className="text-sm font-semibold">
            {t("from")}
            <input
              type="date"
              value={draft.from}
              onChange={(event) => setDraft((current) => ({ ...current, from: event.target.value }))}
              className={fieldClass}
            />
          </label>
          <label className="text-sm font-semibold">
            {t("to")}
            <input
              type="date"
              value={draft.to}
              onChange={(event) => setDraft((current) => ({ ...current, to: event.target.value }))}
              className={fieldClass}
            />
          </label>
          <div className="flex items-end gap-2">
            <button type="submit" className={secondaryButtonClass}>
              {t("search")}
            </button>
            <button
              type="button"
              className={secondaryButtonClass}
              onClick={() => {
                setDraft({
                  status: "",
                  orderType: "",
                  deliveryStatus: "",
                  deliveryMode: "",
                  from: "",
                  to: "",
                  q: "",
                });
                setFilters({});
              }}
            >
              {t("clear")}
            </button>
          </div>
        </form>
      }
      columns={[
        t("orderNumber"),
        t("status"),
        t("kitchen"),
        t("customer"),
        t("total"),
        t("deliveryMode"),
        t("placedAt"),
      ]}
      rows={rows}
      isLoading={query.isLoading}
      error={query.isError ? errorText(query.error) : null}
    />
  );
}
