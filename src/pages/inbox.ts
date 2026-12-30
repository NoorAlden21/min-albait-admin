import { adminRequest } from "../api/client.ts";
import {
  encodeId,
  isRecord,
  readList,
  readNullableString,
  readString,
  unexpected,
} from "../api/parse.ts";

export type InboxItem = {
  publicId: string;
  type: string;
  titleAr: string;
  bodyAr: string;
  data: Record<string, unknown>;
  readAt: string | null;
  createdAt: string | null;
};

export function parseInboxItem(value: unknown): InboxItem {
  if (!isRecord(value)) unexpected();
  return {
    publicId: readString(value.public_id),
    type: readString(value.type),
    titleAr: readString(value.title_ar),
    bodyAr: readString(value.body_ar),
    data: isRecord(value.data) ? value.data : {},
    readAt: readNullableString(value.read_at),
    createdAt: readNullableString(value.created_at),
  };
}

export async function fetchInbox(signal?: AbortSignal): Promise<InboxItem[]> {
  return readList(await adminRequest("/me/notifications", { signal })).map(parseInboxItem);
}

export async function markInboxRead(publicId: string): Promise<InboxItem> {
  return parseInboxItem(
    await adminRequest(`/me/notifications/${encodeId(publicId)}/read`, { method: "POST" }),
  );
}

export function inboxTarget(item: InboxItem): string | null {
  const kitchenId = item.data.kitchen_id;
  const reportId = item.data.report_id;
  const topupId = item.data.topup_id;
  const orderId = item.data.order_id;
  if (typeof kitchenId === "string" && kitchenId) return `/kitchens/${kitchenId}`;
  if (typeof reportId === "string" && reportId) return `/reports/${reportId}`;
  if (typeof topupId === "string" && topupId) return `/topups/${topupId}`;
  if (typeof orderId === "string" && orderId) return `/orders/${orderId}`;
  return null;
}
