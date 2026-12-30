import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { BackLink } from "../components/BackLink.tsx";
import { ConfirmModal } from "../components/ConfirmModal.tsx";
import { Fact, Facts, Ltr, Panel } from "../components/Facts.tsx";
import { cellText, errorText, fieldClass, listedAt, primaryButtonClass, secondaryButtonClass } from "../components/table.ts";
import { choice } from "../copy.ts";
import { useT } from "../i18n.ts";
import { confirmTopup, fetchTopups, rejectTopup } from "./wallet.ts";

export function TopupDetailPage() {
  const { t } = useT();
  const { publicId = "" } = useParams();
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [action, setAction] = useState<"confirm" | "reject" | null>(null);

  const query = useQuery({
    queryKey: ["admin", "topups", "all-for-detail"],
    queryFn: async ({ signal }) => {
      const groups = await Promise.all([
        fetchTopups(undefined, signal),
        fetchTopups("confirmed", signal),
        fetchTopups("rejected", signal),
      ]);
      return groups.flat();
    },
  });
  const topup = query.data?.find((item) => item.publicId === publicId) ?? null;

  const mutation = useMutation({
    mutationFn: async () => {
      if (action === "confirm") {
        const value = Number(amount);
        if (!Number.isInteger(value) || value < 1) throw new Error(t("confirmAmount"));
        return confirmTopup(publicId, value);
      }
      return rejectTopup(publicId, reason);
    },
    onSuccess: async () => {
      setAction(null);
      await queryClient.invalidateQueries({ queryKey: ["admin", "topups"] });
    },
  });

  return (
    <div className="space-y-4">
      <BackLink to="/topups">{t("backToList")}</BackLink>
      <h1 className="text-2xl font-bold text-text-strong">{t("topups")}</h1>
      {query.isError ? (
        <p role="alert" className="text-sm whitespace-pre-line">
          {errorText(query.error)}
        </p>
      ) : null}
      {query.isLoading ? <p className="text-sm text-muted">{t("loading")}</p> : null}
      {topup ? (
        <>
          <Facts>
            <Fact label={t("kitchen")}>
              {topup.kitchen ? (
                <Link to={`/kitchens/${topup.kitchen.publicId}`} className="font-semibold text-brand">
                  {topup.kitchen.nameAr}
                </Link>
              ) : (
                "—"
              )}
            </Fact>
            <Fact label={t("status")}>{choice(topup.status)}</Fact>
            <Fact label={t("method")}>{topup.methodNameAr || topup.method}</Fact>
            <Fact label={t("reference")}>{topup.reference ? <Ltr>{topup.reference}</Ltr> : "—"}</Fact>
            <Fact label={t("amount")}>{cellText(topup.amount)}</Fact>
            <Fact label={t("balance")}>{topup.balance}</Fact>
            <Fact label={t("created")}>{listedAt(topup.createdAt)}</Fact>
            <Fact label={t("rejectionReason")}>{cellText(topup.rejectionReason)}</Fact>
          </Facts>
          {topup.status === "pending" ? (
            <Panel>
              <div className="grid gap-3 md:grid-cols-2">
                <label className="text-sm font-semibold">
                  {t("confirmAmount")}
                  <input value={amount} onChange={(event) => setAmount(event.target.value)} className={fieldClass} />
                </label>
                <label className="text-sm font-semibold">
                  {t("reason")}
                  <input value={reason} onChange={(event) => setReason(event.target.value)} className={fieldClass} />
                </label>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className={primaryButtonClass} onClick={() => setAction("confirm")}>
                  {t("confirm")}
                </button>
                <button type="button" className={secondaryButtonClass} onClick={() => setAction("reject")}>
                  {t("reject")}
                </button>
              </div>
            </Panel>
          ) : null}
        </>
      ) : null}
      <ConfirmModal
        open={action !== null}
        title={action === "reject" ? t("reject") : t("confirm")}
        message={action === "reject" ? t("confirmRejectTopup") : t("confirmTopup")}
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
