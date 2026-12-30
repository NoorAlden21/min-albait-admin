import { adminRequest } from "../api/client.ts";
import {
  encodeId,
  isRecord,
  readBoolean,
  readList,
  readMoney,
  readNullableMoney,
  readNullableString,
  readNumber,
  readString,
  unexpected,
  withQuery,
} from "../api/parse.ts";

export type PaymentMethod = {
  publicId: string;
  code: string;
  nameAr: string;
  recipientName: string;
  accountCode: string;
  instructionsAr: string;
  logoUrl: string | null;
  qrUrl: string | null;
  isActive: boolean;
  sortOrder: number;
};

export type Topup = {
  publicId: string;
  amount: string | null;
  method: string;
  methodNameAr: string | null;
  reference: string | null;
  status: string;
  rejectionReason: string | null;
  balance: string;
  createdAt: string | null;
  confirmedAt: string | null;
  kitchen: { publicId: string; nameAr: string } | null;
};

export function parsePaymentMethod(value: unknown): PaymentMethod {
  if (!isRecord(value)) unexpected();
  return {
    publicId: readString(value.public_id),
    code: readString(value.code),
    nameAr: readString(value.name_ar),
    recipientName: readString(value.recipient_name),
    accountCode: readString(value.account_code),
    instructionsAr: readString(value.instructions_ar),
    logoUrl: readNullableString(value.logo_url),
    qrUrl: readNullableString(value.qr_url),
    isActive: value.is_active === undefined ? true : readBoolean(value.is_active),
    sortOrder: readNumber(value.sort_order),
  };
}

export function parseTopup(value: unknown): Topup {
  if (!isRecord(value)) unexpected();
  const kitchen = value.kitchen;
  return {
    publicId: readString(value.public_id),
    amount: readNullableMoney(value.amount),
    method: readString(value.method),
    methodNameAr: readNullableString(value.method_name_ar),
    reference: readNullableString(value.reference),
    status: readString(value.status),
    rejectionReason: readNullableString(value.rejection_reason),
    balance: readMoney(value.balance),
    createdAt: readNullableString(value.created_at),
    confirmedAt: readNullableString(value.confirmed_at),
    kitchen:
      kitchen === null || kitchen === undefined
        ? null
        : isRecord(kitchen)
          ? { publicId: readString(kitchen.public_id), nameAr: readString(kitchen.name_ar) }
          : unexpected(),
  };
}

export async function fetchPaymentMethods(signal?: AbortSignal): Promise<PaymentMethod[]> {
  return readList(await adminRequest("/admin/payment-methods", { signal })).map(parsePaymentMethod);
}

export async function fetchTopups(status: string | undefined, signal?: AbortSignal): Promise<Topup[]> {
  return readList(await adminRequest(withQuery("/admin/topups", { status }), { signal })).map(parseTopup);
}

export async function createPaymentMethod(input: {
  code: string;
  nameAr: string;
  recipientName: string;
  accountCode: string;
  instructionsAr: string;
  logoUrl: string;
  qrUrl: string;
  isActive: boolean;
  sortOrder: number;
}): Promise<PaymentMethod> {
  return parsePaymentMethod(
    await adminRequest("/admin/payment-methods", {
      method: "POST",
      body: {
        code: input.code,
        name_ar: input.nameAr,
        recipient_name: input.recipientName,
        account_code: input.accountCode,
        instructions_ar: input.instructionsAr,
        logo_url: input.logoUrl.trim() === "" ? null : input.logoUrl.trim(),
        qr_url: input.qrUrl.trim() === "" ? null : input.qrUrl.trim(),
        is_active: input.isActive,
        sort_order: input.sortOrder,
      },
    }),
  );
}

export async function updatePaymentMethod(
  publicId: string,
  input: {
    nameAr: string;
    recipientName: string;
    accountCode: string;
    instructionsAr: string;
    logoUrl: string;
    qrUrl: string;
    isActive: boolean;
    sortOrder: number;
  },
): Promise<PaymentMethod> {
  return parsePaymentMethod(
    await adminRequest(`/admin/payment-methods/${encodeId(publicId)}`, {
      method: "PATCH",
      body: {
        name_ar: input.nameAr,
        recipient_name: input.recipientName,
        account_code: input.accountCode,
        instructions_ar: input.instructionsAr,
        logo_url: input.logoUrl.trim() === "" ? null : input.logoUrl.trim(),
        qr_url: input.qrUrl.trim() === "" ? null : input.qrUrl.trim(),
        is_active: input.isActive,
        sort_order: input.sortOrder,
      },
    }),
  );
}

export async function confirmTopup(publicId: string, amount: number): Promise<Topup> {
  return parseTopup(
    await adminRequest(`/admin/topups/${encodeId(publicId)}/confirm`, {
      method: "POST",
      body: { amount },
    }),
  );
}

export async function rejectTopup(publicId: string, reason: string): Promise<Topup> {
  return parseTopup(
    await adminRequest(`/admin/topups/${encodeId(publicId)}/reject`, {
      method: "POST",
      body: { reason },
    }),
  );
}
