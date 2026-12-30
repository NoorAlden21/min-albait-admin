import { adminRequest } from "../api/client.ts";
import {
  encodeId,
  isRecord,
  readBoolean,
  readList,
  readNullableString,
  readNumber,
  readString,
  unexpected,
  withQuery,
} from "../api/parse.ts";

export type ReportCategory = {
  publicId: string;
  nameAr: string;
  sortOrder: number;
  isActive: boolean;
};

export type AdminReport = {
  publicId: string;
  orderId: string | null;
  orderNumber: string | null;
  categoryId: string | null;
  category: string | null;
  description: string | null;
  status: string;
  resolution: string | null;
  refundAmount: string | null;
  createdAt: string | null;
  resolvedAt: string | null;
  customer: { publicId: string; name: string | null; phone: string } | null;
};

export function parseReportCategory(value: unknown): ReportCategory {
  if (!isRecord(value)) unexpected();
  return {
    publicId: readString(value.public_id),
    nameAr: readString(value.name_ar),
    sortOrder: readNumber(value.sort_order),
    isActive: value.is_active === undefined ? true : readBoolean(value.is_active),
  };
}

export function parseReport(value: unknown): AdminReport {
  if (!isRecord(value)) unexpected();
  const customer = value.customer;
  return {
    publicId: readString(value.public_id),
    orderId: readNullableString(value.order_id),
    orderNumber: readNullableString(value.order_number),
    categoryId: readNullableString(value.category_id),
    category: readNullableString(value.category),
    description: readNullableString(value.description),
    status: readString(value.status),
    resolution: readNullableString(value.resolution),
    refundAmount:
      value.refund_amount === null || value.refund_amount === undefined
        ? null
        : String(value.refund_amount),
    createdAt: readNullableString(value.created_at),
    resolvedAt: readNullableString(value.resolved_at),
    customer:
      customer === null || customer === undefined
        ? null
        : isRecord(customer)
          ? {
              publicId: readString(customer.public_id),
              name: readNullableString(customer.name),
              phone: readString(customer.phone),
            }
          : unexpected(),
  };
}

export async function fetchReportCategories(signal?: AbortSignal): Promise<ReportCategory[]> {
  return readList(await adminRequest("/admin/report-categories", { signal })).map(parseReportCategory);
}

export async function fetchReports(status: string | undefined, signal?: AbortSignal): Promise<AdminReport[]> {
  return readList(await adminRequest(withQuery("/admin/reports", { status }), { signal })).map(parseReport);
}

export async function fetchReport(publicId: string, signal?: AbortSignal): Promise<AdminReport> {
  return parseReport(await adminRequest(`/admin/reports/${encodeId(publicId)}`, { signal }));
}

export async function createReportCategory(input: {
  nameAr: string;
  sortOrder: number;
  isActive: boolean;
}): Promise<ReportCategory> {
  return parseReportCategory(
    await adminRequest("/admin/report-categories", {
      method: "POST",
      body: {
        name_ar: input.nameAr,
        sort_order: input.sortOrder,
        is_active: input.isActive,
      },
    }),
  );
}

export async function updateReportCategory(
  publicId: string,
  input: { nameAr: string; sortOrder: number; isActive: boolean },
): Promise<ReportCategory> {
  return parseReportCategory(
    await adminRequest(`/admin/report-categories/${encodeId(publicId)}`, {
      method: "PATCH",
      body: {
        name_ar: input.nameAr,
        sort_order: input.sortOrder,
        is_active: input.isActive,
      },
    }),
  );
}

export async function updateReport(
  publicId: string,
  input: { status: string; resolution: string; refundAmount: string },
): Promise<AdminReport> {
  const body: Record<string, unknown> = { status: input.status };
  if (input.resolution.trim() !== "") body.resolution = input.resolution.trim();
  if (input.refundAmount.trim() !== "") body.refund_amount = Number(input.refundAmount);
  return parseReport(
    await adminRequest(`/admin/reports/${encodeId(publicId)}`, {
      method: "PATCH",
      body,
    }),
  );
}
