import type { ReactNode } from "react";
import { ApiError } from "../api/client.ts";
import { text } from "../copy.ts";

export const fieldClass =
  "mt-1 w-full rounded-control border border-input bg-surface px-3 py-2 text-sm font-normal text-text outline-none focus:ring-2 focus:ring-brand";

export const primaryButtonClass =
  "rounded-control bg-brand px-3 py-2 text-sm font-semibold text-white disabled:opacity-60";

export const secondaryButtonClass =
  "rounded-control border border-border bg-surface px-3 py-2 text-sm font-semibold text-text disabled:opacity-60";

export type TableRow = {
  id: string;
  cells: ReactNode[];
  to?: string;
};

export function cellText(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "number") return String(value);
  if (typeof value === "string") return value;
  if (typeof value === "boolean") return value ? text("yes") : text("no");
  return "—";
}

export function listedAt(value: unknown): string {
  const raw = cellText(value);
  if (raw === "—") return raw;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    numberingSystem: "latn",
  }).format(date);
}

export function errorText(error: unknown): string {
  if (error instanceof ApiError || error instanceof Error) return error.message;
  return text("requestFailed");
}

export function moneyText(value: unknown, currency?: string | null): string {
  const amount = cellText(value);
  if (amount === "—") return amount;
  return currency ? `${amount} ${currency}` : amount;
}
