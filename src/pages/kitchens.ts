import { adminRequest } from "../api/client.ts";
import {
  encodeId,
  isRecord,
  readBoolean,
  readList,
  readMoney,
  readNullableString,
  readNumber,
  readString,
  unexpected,
  withQuery,
} from "../api/parse.ts";
import { parseOrder, type AdminOrder } from "./orders.ts";

export type KitchenCity = {
  publicId: string;
  nameAr: string;
  nameEn: string | null;
};

export type KitchenOwner = {
  publicId: string;
  phone: string;
  name: string | null;
};

export type KitchenWallet = {
  balance: string;
  currency: string;
};

export type KitchenReview = {
  result: string;
  notes: string | null;
};

export type AdminKitchen = {
  publicId: string;
  nameAr: string;
  bioAr: string | null;
  status: string;
  isOpenNow: boolean;
  acceptsPreorders: boolean;
  deliveryMode: string | null;
  coverUrl: string | null;
  portraitUrl: string | null;
  latitude: string | null;
  longitude: string | null;
  ratingAvg: string;
  ratingCount: number;
  city: KitchenCity | null;
  owner: KitchenOwner | null;
  wallet: KitchenWallet | null;
  ordersCount: number | null;
  review: KitchenReview | null;
};

export type KitchenFilters = {
  status?: string;
  cityId?: string;
  q?: string;
};

function parseCity(value: unknown): KitchenCity | null {
  if (value === null || value === undefined) return null;
  if (!isRecord(value)) unexpected();
  return {
    publicId: readString(value.public_id),
    nameAr: readString(value.name_ar),
    nameEn: readNullableString(value.name_en),
  };
}

function parseOwner(value: unknown): KitchenOwner | null {
  if (value === null || value === undefined) return null;
  if (!isRecord(value)) unexpected();
  return {
    publicId: readString(value.public_id),
    phone: readString(value.phone),
    name: readNullableString(value.name),
  };
}

function parseWallet(value: unknown): KitchenWallet | null {
  if (value === null || value === undefined) return null;
  if (!isRecord(value)) unexpected();
  return {
    balance: readMoney(value.balance),
    currency: readString(value.currency),
  };
}

function parseReview(value: unknown): KitchenReview | null {
  if (value === null || value === undefined) return null;
  if (!isRecord(value)) unexpected();
  return {
    result: readString(value.result),
    notes: readNullableString(value.notes),
  };
}

export function parseKitchen(value: unknown): AdminKitchen {
  if (!isRecord(value)) unexpected();
  return {
    publicId: readString(value.public_id),
    nameAr: readString(value.name_ar),
    bioAr: readNullableString(value.bio_ar),
    status: readString(value.status),
    isOpenNow: readBoolean(value.is_open_now),
    acceptsPreorders: readBoolean(value.accepts_preorders),
    deliveryMode: readNullableString(value.delivery_mode),
    coverUrl: readNullableString(value.cover_url),
    portraitUrl: readNullableString(value.portrait_url),
    latitude: value.latitude === null || value.latitude === undefined ? null : String(value.latitude),
    longitude:
      value.longitude === null || value.longitude === undefined ? null : String(value.longitude),
    ratingAvg: typeof value.rating_avg === "string" ? value.rating_avg : String(readNumber(value.rating_avg)),
    ratingCount: readNumber(value.rating_count),
    city: parseCity(value.city),
    owner: parseOwner(value.owner),
    wallet: parseWallet(value.wallet),
    ordersCount:
      value.orders_count === undefined || value.orders_count === null
        ? null
        : readNumber(value.orders_count),
    review: parseReview(value.review),
  };
}

export function kitchensPath(filters: KitchenFilters): string {
  return withQuery("/admin/kitchens", {
    status: filters.status,
    city_id: filters.cityId,
    q: filters.q,
  });
}

export function kitchenPath(publicId: string): string {
  return `/admin/kitchens/${encodeId(publicId)}`;
}

export async function fetchKitchens(
  filters: KitchenFilters,
  signal?: AbortSignal,
): Promise<AdminKitchen[]> {
  return readList(await adminRequest(kitchensPath(filters), { signal })).map(parseKitchen);
}

export async function fetchKitchen(publicId: string, signal?: AbortSignal): Promise<AdminKitchen> {
  return parseKitchen(await adminRequest(kitchenPath(publicId), { signal }));
}

export async function fetchKitchenOrders(
  publicId: string,
  signal?: AbortSignal,
): Promise<AdminOrder[]> {
  return readList(await adminRequest(`${kitchenPath(publicId)}/orders`, { signal })).map(parseOrder);
}

export async function approveKitchen(publicId: string): Promise<AdminKitchen> {
  return parseKitchen(await adminRequest(`${kitchenPath(publicId)}/approve`, { method: "POST" }));
}

export async function rejectKitchen(publicId: string, notes: string): Promise<AdminKitchen> {
  return parseKitchen(
    await adminRequest(`${kitchenPath(publicId)}/reject`, {
      method: "POST",
      body: { notes: notes.trim() === "" ? null : notes.trim() },
    }),
  );
}

export async function suspendKitchen(publicId: string): Promise<AdminKitchen> {
  return parseKitchen(await adminRequest(`${kitchenPath(publicId)}/suspend`, { method: "POST" }));
}

export async function unsuspendKitchen(publicId: string): Promise<AdminKitchen> {
  return parseKitchen(await adminRequest(`${kitchenPath(publicId)}/unsuspend`, { method: "POST" }));
}

export async function creditKitchen(
  publicId: string,
  input: { amount: number; method: string; reference: string },
): Promise<void> {
  await adminRequest(`${kitchenPath(publicId)}/topups`, {
    method: "POST",
    body: {
      amount: input.amount,
      method: input.method,
      reference: input.reference.trim() === "" ? null : input.reference.trim(),
    },
  });
}
