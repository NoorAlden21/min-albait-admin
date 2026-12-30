import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { BackLink } from "../components/BackLink.tsx";
import { DataTable } from "../components/DataTable.tsx";
import { Fact, Facts, Ltr } from "../components/Facts.tsx";
import { cellText, errorText, listedAt } from "../components/table.ts";
import { choice } from "../copy.ts";
import { useT } from "../i18n.ts";
import { fetchOrder } from "./orders.ts";

export function OrderDetailPage() {
  const { t } = useT();
  const { publicId = "" } = useParams();
  const query = useQuery({
    queryKey: ["admin", "orders", publicId],
    queryFn: ({ signal }) => fetchOrder(publicId, signal),
    enabled: publicId !== "",
  });
  const order = query.data;
  const street =
    order?.address && typeof order.address.street_text === "string" ? order.address.street_text : null;

  return (
    <div className="space-y-4">
      <BackLink to="/orders">{t("backToList")}</BackLink>
      <h1 className="text-2xl font-bold text-text-strong">
        {order ? <Ltr>{order.orderNumber}</Ltr> : t("orders")}
      </h1>
      {query.isError ? (
        <p role="alert" className="text-sm whitespace-pre-line">
          {errorText(query.error)}
        </p>
      ) : null}
      {query.isLoading ? <p className="text-sm text-muted">{t("loading")}</p> : null}
      {order ? (
        <>
          <Facts>
            <Fact label={t("status")}>{choice(order.status)}</Fact>
            <Fact label={t("orderType")}>{choice(order.orderType)}</Fact>
            <Fact label={t("kitchen")}>
              {order.kitchen ? (
                <Link to={`/kitchens/${order.kitchen.publicId}`} className="font-semibold text-brand">
                  {order.kitchen.nameAr}
                </Link>
              ) : (
                "—"
              )}
            </Fact>
            <Fact label={t("customer")}>
              {order.customer ? (
                <Link to={`/users/${order.customer.publicId}`} className="font-semibold text-brand">
                  {order.customer.name || order.customer.phone}
                </Link>
              ) : (
                "—"
              )}
            </Fact>
            <Fact label={t("total")}>{order.total}</Fact>
            <Fact label={t("subtotal")}>{order.subtotal}</Fact>
            <Fact label={t("discount")}>{order.discount}</Fact>
            <Fact label={t("deliveryFee")}>{order.deliveryFee}</Fact>
            <Fact label={t("kitchenPayable")}>{order.kitchenPayable}</Fact>
            <Fact label={t("commission")}>{cellText(order.commissionAmount)}</Fact>
            <Fact label={t("deliveryMode")}>{choice(order.deliveryMode)}</Fact>
            <Fact label={t("deliveryStatus")}>{choice(order.delivery?.status)}</Fact>
            <Fact label={t("driver")}>
              {order.delivery?.driver
                ? order.delivery.driver.name || order.delivery.driver.phone
                : "—"}
            </Fact>
            <Fact label={t("placedAt")}>{listedAt(order.placedAt)}</Fact>
            <Fact label={t("scheduledFor")}>{listedAt(order.scheduledFor)}</Fact>
            <Fact label={t("deliveredAt")}>{listedAt(order.deliveredAt)}</Fact>
            <Fact label={t("cancelledAt")}>{listedAt(order.cancelledAt)}</Fact>
            <Fact label={t("customerNotes")}>{cellText(order.customerNotes)}</Fact>
            <Fact label={t("address")}>{cellText(street)}</Fact>
            <Fact label={t("paymentMethod")}>{cellText(order.paymentMethod)}</Fact>
          </Facts>
          <DataTable
            title={t("items")}
            columns={[t("name"), t("quantity"), t("unitPrice"), t("lineTotal"), t("notes")]}
            rows={order.items.map((item, index) => ({
              id: item.dishId ?? String(index),
              cells: [item.nameAr, item.quantity, item.unitPrice, item.lineTotal, cellText(item.notes)],
            }))}
            isLoading={false}
            error={null}
          />
        </>
      ) : null}
    </div>
  );
}
