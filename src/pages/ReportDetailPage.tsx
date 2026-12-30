import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { BackLink } from "../components/BackLink.tsx";
import { Fact, Facts, Ltr, Panel } from "../components/Facts.tsx";
import { cellText, errorText, fieldClass, listedAt, primaryButtonClass } from "../components/table.ts";
import { choice } from "../copy.ts";
import { useT } from "../i18n.ts";
import { fetchReport, updateReport } from "./reports.ts";

export function ReportDetailPage() {
  const { t } = useT();
  const { publicId = "" } = useParams();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["admin", "reports", publicId],
    queryFn: ({ signal }) => fetchReport(publicId, signal),
    enabled: publicId !== "",
  });
  const report = query.data;
  const [status, setStatus] = useState("");
  const [resolution, setResolution] = useState("");
  const [refundAmount, setRefundAmount] = useState("");

  const save = useMutation({
    mutationFn: () =>
      updateReport(publicId, {
        status: status || nextStatus(report?.status ?? "open"),
        resolution,
        refundAmount,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "reports"] });
    },
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save.mutate();
  }

  const closed = report?.status === "resolved" || report?.status === "rejected";

  return (
    <div className="space-y-4">
      <BackLink to="/reports">{t("backToList")}</BackLink>
      <h1 className="text-2xl font-bold text-text-strong">{t("reports")}</h1>
      {query.isError ? (
        <p role="alert" className="text-sm whitespace-pre-line">
          {errorText(query.error)}
        </p>
      ) : null}
      {query.isLoading ? <p className="text-sm text-muted">{t("loading")}</p> : null}
      {report ? (
        <>
          <Facts>
            <Fact label={t("orderNumber")}>
              {report.orderId ? (
                <Link to={`/orders/${report.orderId}`} className="font-semibold text-brand">
                  <Ltr>{report.orderNumber ?? report.orderId}</Ltr>
                </Link>
              ) : (
                "—"
              )}
            </Fact>
            <Fact label={t("category")}>{cellText(report.category)}</Fact>
            <Fact label={t("status")}>{choice(report.status)}</Fact>
            <Fact label={t("customer")}>
              {report.customer ? report.customer.name || report.customer.phone : "—"}
            </Fact>
            <Fact label={t("description")}>{cellText(report.description)}</Fact>
            <Fact label={t("resolution")}>{cellText(report.resolution)}</Fact>
            <Fact label={t("refundAmount")}>{cellText(report.refundAmount)}</Fact>
            <Fact label={t("created")}>{listedAt(report.createdAt)}</Fact>
          </Facts>
          {!closed ? (
            <Panel title={t("edit")}>
              <form onSubmit={onSubmit} className="grid gap-3 md:grid-cols-2">
                <label className="text-sm font-semibold">
                  {t("status")}
                  <select
                    value={status || nextStatus(report.status)}
                    onChange={(event) => setStatus(event.target.value)}
                    className={fieldClass}
                  >
                    {report.status === "open" ? <option value="investigating">{t("investigate")}</option> : null}
                    <option value="resolved">{t("resolve")}</option>
                    <option value="rejected">{t("reject")}</option>
                  </select>
                </label>
                <label className="text-sm font-semibold">
                  {t("refundAmount")}
                  <input
                    value={refundAmount}
                    onChange={(event) => setRefundAmount(event.target.value)}
                    className={fieldClass}
                  />
                </label>
                <label className="text-sm font-semibold md:col-span-2">
                  {t("resolution")}
                  <textarea
                    value={resolution}
                    onChange={(event) => setResolution(event.target.value)}
                    className={fieldClass}
                    rows={3}
                  />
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
          ) : null}
        </>
      ) : null}
    </div>
  );
}

function nextStatus(status: string): string {
  return status === "open" ? "investigating" : "resolved";
}
