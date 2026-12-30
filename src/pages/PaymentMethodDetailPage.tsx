import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { BackLink } from "../components/BackLink.tsx";
import { Fact, Facts, Ltr, Panel } from "../components/Facts.tsx";
import { errorText, fieldClass, primaryButtonClass } from "../components/table.ts";
import { useT } from "../i18n.ts";
import { fetchPaymentMethods, updatePaymentMethod } from "./wallet.ts";

export function PaymentMethodDetailPage() {
  const { t } = useT();
  const { publicId = "" } = useParams();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["admin", "payment-methods"],
    queryFn: ({ signal }) => fetchPaymentMethods(signal),
  });
  const method = query.data?.find((item) => item.publicId === publicId) ?? null;

  const [nameAr, setNameAr] = useState<string | null>(null);
  const [recipientName, setRecipientName] = useState<string | null>(null);
  const [accountCode, setAccountCode] = useState<string | null>(null);
  const [instructionsAr, setInstructionsAr] = useState<string | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<string | null>(null);
  const [isActive, setIsActive] = useState<boolean | null>(null);

  const save = useMutation({
    mutationFn: () =>
      updatePaymentMethod(publicId, {
        nameAr: nameAr ?? method?.nameAr ?? "",
        recipientName: recipientName ?? method?.recipientName ?? "",
        accountCode: accountCode ?? method?.accountCode ?? "",
        instructionsAr: instructionsAr ?? method?.instructionsAr ?? "",
        logoUrl: logoUrl ?? method?.logoUrl ?? "",
        qrUrl: qrUrl ?? method?.qrUrl ?? "",
        isActive: isActive ?? method?.isActive ?? true,
        sortOrder: Number(sortOrder ?? method?.sortOrder ?? 0),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "payment-methods"] });
    },
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save.mutate();
  }

  return (
    <div className="space-y-4">
      <BackLink to="/payment-methods">{t("backToList")}</BackLink>
      <h1 className="text-2xl font-bold text-text-strong">{method?.nameAr ?? t("paymentMethods")}</h1>
      {query.isError ? (
        <p role="alert" className="text-sm whitespace-pre-line">
          {errorText(query.error)}
        </p>
      ) : null}
      {method ? (
        <>
          <Facts>
            <Fact label={t("code")}>
              <Ltr>{method.code}</Ltr>
            </Fact>
            <Fact label={t("accountCode")}>
              <Ltr>{method.accountCode}</Ltr>
            </Fact>
            <Fact label={t("status")}>{method.isActive ? t("active") : t("inactive")}</Fact>
          </Facts>
          <Panel title={t("edit")}>
            <form onSubmit={onSubmit} className="grid gap-3 md:grid-cols-2">
              <label className="text-sm font-semibold">
                {t("nameAr")}
                <input
                  value={nameAr ?? method.nameAr}
                  onChange={(event) => setNameAr(event.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="text-sm font-semibold">
                {t("recipientName")}
                <input
                  value={recipientName ?? method.recipientName}
                  onChange={(event) => setRecipientName(event.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="text-sm font-semibold">
                {t("accountCode")}
                <input
                  value={accountCode ?? method.accountCode}
                  onChange={(event) => setAccountCode(event.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="text-sm font-semibold">
                {t("sortOrder")}
                <input
                  value={sortOrder ?? String(method.sortOrder)}
                  onChange={(event) => setSortOrder(event.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="text-sm font-semibold md:col-span-2">
                {t("instructionsAr")}
                <textarea
                  value={instructionsAr ?? method.instructionsAr}
                  onChange={(event) => setInstructionsAr(event.target.value)}
                  className={fieldClass}
                  rows={3}
                />
              </label>
              <label className="text-sm font-semibold">
                {t("logoUrl")}
                <input
                  value={logoUrl ?? method.logoUrl ?? ""}
                  onChange={(event) => setLogoUrl(event.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="text-sm font-semibold">
                {t("qrUrl")}
                <input
                  value={qrUrl ?? method.qrUrl ?? ""}
                  onChange={(event) => setQrUrl(event.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="flex items-end gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={isActive ?? method.isActive}
                  onChange={(event) => setIsActive(event.target.checked)}
                />
                {t("isActive")}
              </label>
              <div>
                <button type="submit" disabled={save.isPending} className={primaryButtonClass}>
                  {t("save")}
                </button>
              </div>
            </form>
            {save.isError ? (
              <p role="alert" className="mt-3 text-sm whitespace-pre-line">
                {errorText(save.error)}
              </p>
            ) : null}
          </Panel>
        </>
      ) : query.isLoading ? (
        <p className="text-sm text-muted">{t("loading")}</p>
      ) : null}
    </div>
  );
}
