import type { MouseEvent, ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useT } from "../i18n.ts";
import type { TableRow } from "./table.ts";

function headClass(): string {
  return "px-4 py-3 text-start font-semibold whitespace-nowrap";
}

function bodyClass(): string {
  return "px-4 py-3 text-start text-text whitespace-nowrap";
}

function IdCell({ to, children }: { to?: string; children: ReactNode }) {
  const className = "font-semibold text-brand";
  if (!to) return <span className={className}>{children}</span>;
  return (
    <Link to={to} className={className}>
      {children}
    </Link>
  );
}

export function DataTable({
  title,
  filters,
  columns,
  rows,
  isLoading,
  error,
}: {
  title?: string;
  filters?: ReactNode;
  columns: string[];
  rows: TableRow[];
  isLoading: boolean;
  error: string | null;
}) {
  const navigate = useNavigate();
  const { t } = useT();

  function openRow(row: TableRow, event: MouseEvent<HTMLTableRowElement>) {
    if (!row.to) return;
    const target = event.target;
    if (target instanceof Element && target.closest("button, a, input, select, textarea, label")) {
      return;
    }
    navigate(row.to);
  }

  return (
    <div>
      {title ? <h1 className="text-2xl font-bold text-text-strong">{title}</h1> : null}
      <section className={`${title ? "mt-4 " : ""}rounded-card border border-border bg-surface`}>
        {filters ? <div className="border-b border-border p-4">{filters}</div> : null}
        {error ? (
          <p role="alert" className="p-6 text-sm whitespace-pre-line text-text-strong">
            {error}
          </p>
        ) : isLoading ? (
          <p className="p-6 text-sm text-muted">{t("loading")}</p>
        ) : rows.length === 0 ? (
          <p className="p-6 text-sm text-muted">{t("noResults")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-start text-sm">
              <thead>
                <tr className="border-b border-border text-muted">
                  {columns.map((column) => (
                    <th key={column} className={headClass()}>
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={row.to ? (event) => openRow(row, event) : undefined}
                    className={[
                      "border-b border-border last:border-b-0",
                      row.to ? "cursor-pointer hover:bg-tint" : "",
                    ].join(" ")}
                  >
                    {row.cells.map((cell, index) => (
                      <td key={columns[index]} className={bodyClass()}>
                        {index === 0 ? <IdCell to={row.to}>{cell}</IdCell> : cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
