import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { BackLink } from "../components/BackLink.tsx";
import { ConfirmModal } from "../components/ConfirmModal.tsx";
import { DataTable } from "../components/DataTable.tsx";
import { Fact, Facts, Ltr, Panel } from "../components/Facts.tsx";
import {
  cellText,
  errorText,
  fieldClass,
  listedAt,
  moneyText,
  primaryButtonClass,
  secondaryButtonClass,
} from "../components/table.ts";
import { choice } from "../copy.ts";
import { useT } from "../i18n.ts";
import { localizedPair } from "../locale.ts";
import {
  approveKitchen,
  creditKitchen,
  fetchKitchen,
  fetchKitchenOrders,
  rejectKitchen,
  suspendKitchen,
  unsuspendKitchen,
} from "./kitchens.ts";

type Action = "approve" | "reject" | "suspend" | "unsuspend" | "credit" | null;

export function KitchenDetailPage() {
  const { t } = useT();
  const { publicId = "" } = useParams();
  const queryClient = useQueryClient();
  const [action, setAction] = useState<Action>(null);
  const [notes, setNotes] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("cash");
  const [reference, setReference] = useState("");

  const kitchenQuery = useQuery({
    queryKey: ["admin", "kitchens", publicId],
    queryFn: ({ signal }) => fetchKitchen(publicId, signal),
    enabled: publicId !== "",
  });

  const ordersQuery = useQuery({
    queryKey: ["admin", "kitchens", publicId, "orders"],
    queryFn: ({ signal }) => fetchKitchenOrders(publicId, signal),
    enabled: publicId !== "",
  });

  const mutation = useMutation({
    mutationFn: async () => {
      if (action === "approve") return approveKitchen(publicId);
      if (action === "reject") return rejectKitchen(publicId, notes);
      if (action === "suspend") return suspendKitchen(publicId);
      if (action === "unsuspend") return unsuspendKitchen(publicId);
      if (action === "credit") {
        const value = Number(amount);
        if (!Number.isInteger(value) || value < 1) throw new Error(t("amount"));
        await creditKitchen(publicId, { amount: value, method, reference });
      }
    },
    onSuccess: async () => {
      setAction(null);
      await queryClient.invalidateQueries({ queryKey: ["admin", "kitchens"] });
      await queryClient.invalidateQueries({ queryKey: ["admin", "topups"] });
    },
  });

  const kitchen = kitchenQuery.data;

  return (
    <div className="space-y-4">
      <BackLink to="/kitchens">{t("backToList")}</BackLink>
      <h1 className="text-2xl font-bold text-text-strong">{kitchen?.nameAr ?? t("kitchens")}</h1>
      {kitchenQuery.isError ? (
        <p role="alert" className="text-sm whitespace-pre-line">
          {errorText(kitchenQuery.error)}
        </p>
      ) : null}
      {kitchenQuery.isLoading ? <p className="text-sm text-muted">{t("loading")}</p> : null}
      {kitchen ? (
        <>
          <Facts>
            <Fact label={t("status")}>{choice(kitchen.status)}</Fact>
            <Fact label={t("city")}>
              {kitchen.city ? localizedPair(kitchen.city.nameEn ?? "", kitchen.city.nameAr) : "—"}
            </Fact>
            <Fact label={t("owner")}>
              {kitchen.owner ? (
                <Link to={`/users/${kitchen.owner.publicId}`} className="font-semibold text-brand">
                  {kitchen.owner.name || kitchen.owner.phone}
                </Link>
              ) : (
                "—"
              )}
            </Fact>
            <Fact label={t("wallet")}>
              {kitchen.wallet ? moneyText(kitchen.wallet.balance, kitchen.wallet.currency) : "—"}
            </Fact>
            <Fact label={t("openNow")}>{kitchen.isOpenNow ? t("yes") : t("no")}</Fact>
            <Fact label={t("preorders")}>{kitchen.acceptsPreorders ? t("yes") : t("no")}</Fact>
            <Fact label={t("deliveryMode")}>{choice(kitchen.deliveryMode)}</Fact>
            <Fact label={t("ordersCount")}>{cellText(kitchen.ordersCount)}</Fact>
            <Fact label={t("rating")}>
              {kitchen.ratingAvg} · {kitchen.ratingCount}
            </Fact>
            <Fact label={t("bio")}>{cellText(kitchen.bioAr)}</Fact>
            <Fact label={t("review")}>
              {kitchen.review ? `${choice(kitchen.review.result)} · ${cellText(kitchen.review.notes)}` : "—"}
            </Fact>
            <Fact label={t("coordinates")}>
              {kitchen.latitude && kitchen.longitude ? (
                <Ltr>
                  {kitchen.latitude}, {kitchen.longitude}
                </Ltr>
              ) : (
                "—"
              )}
            </Fact>
          </Facts>
          <div className="flex flex-wrap gap-2">
            {kitchen.status === "pending" ? (
              <>
                <button type="button" className={primaryButtonClass} onClick={() => setAction("approve")}>
                  {t("approve")}
                </button>
                <button type="button" className={secondaryButtonClass} onClick={() => setAction("reject")}>
                  {t("reject")}
                </button>
              </>
            ) : null}
            {kitchen.status === "approved" ? (
              <button type="button" className={secondaryButtonClass} onClick={() => setAction("suspend")}>
                {t("suspend")}
              </button>
            ) : null}
            {kitchen.status === "suspended" ? (
              <button type="button" className={primaryButtonClass} onClick={() => setAction("unsuspend")}>
                {t("unsuspend")}
              </button>
            ) : null}
          </div>
          {kitchen.status === "pending" ? (
            <Panel title={t("notes")}>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                className={fieldClass}
                rows={3}
              />
            </Panel>
          ) : null}
          <Panel title={t("directCredit")}>
            <form
              className="grid gap-3 md:grid-cols-4"
              onSubmit={(event) => {
                event.preventDefault();
                setAction("credit");
              }}
            >
              <label className="text-sm font-semibold">
                {t("amount")}
                <input value={amount} onChange={(event) => setAmount(event.target.value)} className={fieldClass} />
              </label>
              <label className="text-sm font-semibold">
                {t("method")}
                <input value={method} onChange={(event) => setMethod(event.target.value)} className={fieldClass} />
              </label>
              <label className="text-sm font-semibold">
                {t("reference")}
                <input
                  value={reference}
                  onChange={(event) => setReference(event.target.value)}
                  className={fieldClass}
                />
              </label>
              <div className="flex items-end">
                <button type="submit" className={primaryButtonClass}>
                  {t("directCredit")}
                </button>
              </div>
            </form>
          </Panel>
          <DataTable
            title={t("orders")}
            columns={[t("orderNumber"), t("status"), t("customer"), t("total"), t("placedAt")]}
            rows={
              ordersQuery.data?.map((order) => ({
                id: order.publicId,
                to: `/orders/${order.publicId}`,
                cells: [
                  <Ltr key={order.publicId}>{order.orderNumber}</Ltr>,
                  choice(order.status),
                  order.customer?.name || order.customer?.phone || "—",
                  order.total,
                  listedAt(order.placedAt),
                ],
              })) ?? []
            }
            isLoading={ordersQuery.isLoading}
            error={ordersQuery.isError ? errorText(ordersQuery.error) : null}
          />
        </>
      ) : null}
      <ConfirmModal
        open={action !== null}
        title={
          action === "approve"
            ? t("approve")
            : action === "reject"
              ? t("reject")
              : action === "suspend"
                ? t("suspend")
                : action === "unsuspend"
                  ? t("unsuspend")
                  : t("directCredit")
        }
        message={
          action === "approve"
            ? t("confirmApprove")
            : action === "reject"
              ? t("confirmRejectKitchen")
              : action === "suspend"
                ? t("confirmSuspend")
                : action === "unsuspend"
                  ? t("confirmUnsuspend")
                  : t("confirmCredit")
        }
        confirmLabel={t("confirm")}
        cancelLabel={t("cancel")}
        pending={mutation.isPending}
        error={mutation.isError ? errorText(mutation.error) : null}
        onCancel={() => setAction(null)}
        onConfirm={() => mutation.mutate()}
      />
    </div>
  );
}
