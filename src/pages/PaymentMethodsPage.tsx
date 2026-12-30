import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DataTable } from "../components/DataTable.tsx";
import { Ltr, Panel } from "../components/Facts.tsx";
import { errorText, fieldClass, primaryButtonClass } from "../components/table.ts";
import { useT } from "../i18n.ts";
import { createPaymentMethod, fetchPaymentMethods } from "./wallet.ts";

export function PaymentMethodsPage() {
  const { t } = useT();
  const queryClient = useQueryClient();
  const [code, setCode] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [accountCode, setAccountCode] = useState("");
  const [instructionsAr, setInstructionsAr] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [qrUrl, setQrUrl] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);

  const query = useQuery({
    queryKey: ["admin", "payment-methods"],
    queryFn: ({ signal }) => fetchPaymentMethods(signal),
  });

  const create = useMutation({
    mutationFn: () =>
      createPaymentMethod({
        code,
        nameAr,
        recipientName,
        accountCode,
        instructionsAr,
        logoUrl,
        qrUrl,
        isActive,
        sortOrder: Number(sortOrder),
      }),
    onSuccess: async () => {
      setCode("");
      setNameAr("");
      setRecipientName("");
      setAccountCode("");
      setInstructionsAr("");
      setLogoUrl("");
      setQrUrl("");
      setSortOrder("0");
      setIsActive(true);
      await queryClient.invalidateQueries({ queryKey: ["admin", "payment-methods"] });
    },
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    create.mutate();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-text-strong">{t("paymentMethods")}</h1>
      <Panel title={t("newPaymentMethod")}>
        <form onSubmit={onSubmit} className="grid gap-3 md:grid-cols-2">
          <label className="text-sm font-semibold">
            {t("code")}
            <input required value={code} onChange={(event) => setCode(event.target.value)} className={fieldClass} />
          </label>
          <label className="text-sm font-semibold">
            {t("nameAr")}
            <input required value={nameAr} onChange={(event) => setNameAr(event.target.value)} className={fieldClass} />
          </label>
          <label className="text-sm font-semibold">
            {t("recipientName")}
            <input
              required
              value={recipientName}
              onChange={(event) => setRecipientName(event.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="text-sm font-semibold">
            {t("accountCode")}
            <input
              required
              value={accountCode}
              onChange={(event) => setAccountCode(event.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="text-sm font-semibold md:col-span-2">
            {t("instructionsAr")}
            <textarea
              required
              value={instructionsAr}
              onChange={(event) => setInstructionsAr(event.target.value)}
              className={fieldClass}
              rows={3}
            />
          </label>
          <label className="text-sm font-semibold">
            {t("logoUrl")}
            <input value={logoUrl} onChange={(event) => setLogoUrl(event.target.value)} className={fieldClass} />
          </label>
          <label className="text-sm font-semibold">
            {t("qrUrl")}
            <input value={qrUrl} onChange={(event) => setQrUrl(event.target.value)} className={fieldClass} />
          </label>
          <label className="text-sm font-semibold">
            {t("sortOrder")}
            <input value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} className={fieldClass} />
          </label>
          <label className="flex items-end gap-2 text-sm font-semibold">
            <input type="checkbox" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} />
            {t("isActive")}
          </label>
          <div>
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
        columns={[t("name"), t("code"), t("recipientName"), t("status"), t("sortOrder")]}
        rows={
          query.data?.map((method) => ({
            id: method.publicId,
            to: `/payment-methods/${method.publicId}`,
            cells: [
              method.nameAr,
              <Ltr key={method.publicId}>{method.code}</Ltr>,
              method.recipientName,
              method.isActive ? t("active") : t("inactive"),
              method.sortOrder,
            ],
          })) ?? []
        }
        isLoading={query.isLoading}
        error={query.isError ? errorText(query.error) : null}
      />
    </div>
  );
}
