import { adminRequest, publicRequest } from "../api/client.ts";
import {
  encodeId,
  isRecord,
  readList,
  readNullableString,
  readNumber,
  readString,
  unexpected,
} from "../api/parse.ts";

export type DishCategory = {
  publicId: string;
  nameAr: string;
  sortOrder: number;
};

export type Cuisine = {
  publicId: string;
  nameAr: string;
  nameEn: string | null;
};

export function parseDishCategory(value: unknown): DishCategory {
  if (!isRecord(value)) unexpected();
  return {
    publicId: readString(value.public_id),
    nameAr: readString(value.name_ar),
    sortOrder: readNumber(value.sort_order),
  };
}

export function parseCuisine(value: unknown): Cuisine {
  if (!isRecord(value)) unexpected();
  return {
    publicId: readString(value.public_id),
    nameAr: readString(value.name_ar),
    nameEn: readNullableString(value.name_en),
  };
}

export async function fetchDishCategories(signal?: AbortSignal): Promise<DishCategory[]> {
  return readList(await publicRequest("/dish-categories", { signal })).map(parseDishCategory);
}

export async function fetchCuisines(signal?: AbortSignal): Promise<Cuisine[]> {
  return readList(await publicRequest("/cuisines", { signal })).map(parseCuisine);
}

export async function createDishCategory(nameAr: string, sortOrder: number): Promise<DishCategory> {
  return parseDishCategory(
    await adminRequest("/admin/dish-categories", {
      method: "POST",
      body: { name_ar: nameAr, sort_order: sortOrder },
    }),
  );
}

export async function updateDishCategory(
  publicId: string,
  input: { nameAr: string; sortOrder: number },
): Promise<DishCategory> {
  return parseDishCategory(
    await adminRequest(`/admin/dish-categories/${encodeId(publicId)}`, {
      method: "PATCH",
      body: { name_ar: input.nameAr, sort_order: input.sortOrder },
    }),
  );
}

export async function createCuisine(nameAr: string, nameEn: string): Promise<Cuisine> {
  return parseCuisine(
    await adminRequest("/admin/cuisines", {
      method: "POST",
      body: { name_ar: nameAr, name_en: nameEn.trim() === "" ? null : nameEn.trim() },
    }),
  );
}

export async function updateCuisine(
  publicId: string,
  input: { nameAr: string; nameEn: string },
): Promise<Cuisine> {
  return parseCuisine(
    await adminRequest(`/admin/cuisines/${encodeId(publicId)}`, {
      method: "PATCH",
      body: { name_ar: input.nameAr, name_en: input.nameEn.trim() === "" ? null : input.nameEn.trim() },
    }),
  );
}
