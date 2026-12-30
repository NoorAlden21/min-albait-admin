import { adminRequest } from "../api/client.ts";
import {
  encodeId,
  isRecord,
  readBoolean,
  readList,
  readNullableString,
  readString,
  unexpected,
} from "../api/parse.ts";

export type AdminCity = {
  publicId: string;
  nameAr: string;
  nameEn: string | null;
  isActive: boolean;
};

export type FeeTier = {
  publicId: string;
  minKm: string;
  maxKm: string;
  fee: string;
  isActive: boolean;
};

export function parseCity(value: unknown): AdminCity {
  if (!isRecord(value)) unexpected();
  return {
    publicId: readString(value.public_id),
    nameAr: readString(value.name_ar),
    nameEn: readNullableString(value.name_en),
    isActive: readBoolean(value.is_active),
  };
}

export function parseFeeTier(value: unknown): FeeTier {
  if (!isRecord(value)) unexpected();
  return {
    publicId: readString(value.public_id),
    minKm: value.min_km === null || value.min_km === undefined ? "" : String(value.min_km),
    maxKm: value.max_km === null || value.max_km === undefined ? "" : String(value.max_km),
    fee: value.fee === null || value.fee === undefined ? "" : String(value.fee),
    isActive: readBoolean(value.is_active),
  };
}

export async function fetchCities(signal?: AbortSignal): Promise<AdminCity[]> {
  return readList(await adminRequest("/admin/cities", { signal })).map(parseCity);
}

export async function fetchFeeTiers(cityId: string, signal?: AbortSignal): Promise<FeeTier[]> {
  return readList(
    await adminRequest(`/admin/cities/${encodeId(cityId)}/fee-tiers`, { signal }),
  ).map(parseFeeTier);
}

export async function createCity(input: {
  nameAr: string;
  nameEn: string;
  isActive: boolean;
}): Promise<AdminCity> {
  return parseCity(
    await adminRequest("/admin/cities", {
      method: "POST",
      body: {
        name_ar: input.nameAr,
        name_en: input.nameEn.trim() === "" ? null : input.nameEn.trim(),
        is_active: input.isActive,
      },
    }),
  );
}

export async function updateCity(
  publicId: string,
  input: { nameAr: string; nameEn: string; isActive: boolean },
): Promise<AdminCity> {
  return parseCity(
    await adminRequest(`/admin/cities/${encodeId(publicId)}`, {
      method: "PATCH",
      body: {
        name_ar: input.nameAr,
        name_en: input.nameEn.trim() === "" ? null : input.nameEn.trim(),
        is_active: input.isActive,
      },
    }),
  );
}

export async function createFeeTier(
  cityId: string,
  input: { minKm: number; maxKm: number; fee: number; isActive: boolean },
): Promise<FeeTier> {
  return parseFeeTier(
    await adminRequest(`/admin/cities/${encodeId(cityId)}/fee-tiers`, {
      method: "POST",
      body: {
        min_km: input.minKm,
        max_km: input.maxKm,
        fee: input.fee,
        is_active: input.isActive,
      },
    }),
  );
}

export async function updateFeeTier(
  publicId: string,
  input: { minKm: number; maxKm: number; fee: number; isActive: boolean },
): Promise<FeeTier> {
  return parseFeeTier(
    await adminRequest(`/admin/fee-tiers/${encodeId(publicId)}`, {
      method: "PATCH",
      body: {
        min_km: input.minKm,
        max_km: input.maxKm,
        fee: input.fee,
        is_active: input.isActive,
      },
    }),
  );
}
