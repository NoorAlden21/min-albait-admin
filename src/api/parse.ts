import { ApiError } from "./client.ts";
import { text } from "../copy.ts";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function unexpected(): never {
  throw new ApiError(text("unexpected"), 200);
}

export function readList(body: unknown): unknown[] {
  if (!isRecord(body) || !Array.isArray(body.data)) unexpected();
  return body.data;
}

export function readString(value: unknown): string {
  if (typeof value !== "string") unexpected();
  return value;
}

export function readNullableString(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") unexpected();
  return value;
}

export function readMoney(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  unexpected();
}

export function readNullableMoney(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  return readMoney(value);
}

export function readBoolean(value: unknown): boolean {
  if (typeof value !== "boolean") unexpected();
  return value;
}

export function readNumber(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) {
    return Number(value);
  }
  unexpected();
}

export function readNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  return readNumber(value);
}

export function readStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) unexpected();
  return value.map((item) => readString(item));
}

export function encodeId(value: string): string {
  return encodeURIComponent(value);
}

export function withQuery(
  path: string,
  params: Record<string, string | number | boolean | undefined>,
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `${path}?${query}` : path;
}

export function emptyToUndefined(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}
