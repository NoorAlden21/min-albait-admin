import { adminRequest } from "../api/client.ts";
import {
  encodeId,
  isRecord,
  readBoolean,
  readList,
  readNullableString,
  readString,
  readStringArray,
  unexpected,
  withQuery,
} from "../api/parse.ts";

export type UserKitchen = {
  publicId: string;
  nameAr: string;
  status: string;
};

export type AdminUser = {
  publicId: string;
  phone: string;
  name: string | null;
  locale: string;
  isActive: boolean;
  roles: string[];
  phoneVerifiedAt: string | null;
  createdAt: string | null;
  kitchen: UserKitchen | null;
};

export type UserFilters = {
  role?: string;
  phone?: string;
  q?: string;
  isActive?: string;
};

function parseKitchen(value: unknown): UserKitchen | null {
  if (value === null || value === undefined) return null;
  if (!isRecord(value)) unexpected();
  return {
    publicId: readString(value.public_id),
    nameAr: readString(value.name_ar),
    status: readString(value.status),
  };
}

export function parseUser(value: unknown): AdminUser {
  if (!isRecord(value)) unexpected();
  return {
    publicId: readString(value.public_id),
    phone: readString(value.phone),
    name: readNullableString(value.name),
    locale: readString(value.locale),
    isActive: readBoolean(value.is_active),
    roles: readStringArray(value.roles),
    phoneVerifiedAt: readNullableString(value.phone_verified_at),
    createdAt: readNullableString(value.created_at),
    kitchen: parseKitchen(value.kitchen),
  };
}

export function usersPath(filters: UserFilters): string {
  return withQuery("/admin/users", {
    role: filters.role,
    phone: filters.phone,
    q: filters.q,
    is_active: filters.isActive,
  });
}

export function userPath(publicId: string): string {
  return `/admin/users/${encodeId(publicId)}`;
}

export async function fetchUsers(filters: UserFilters, signal?: AbortSignal): Promise<AdminUser[]> {
  return readList(await adminRequest(usersPath(filters), { signal })).map(parseUser);
}

export async function fetchUser(publicId: string, signal?: AbortSignal): Promise<AdminUser> {
  return parseUser(await adminRequest(userPath(publicId), { signal }));
}

export async function grantRole(publicId: string, role: string): Promise<AdminUser> {
  return parseUser(
    await adminRequest(`${userPath(publicId)}/roles`, {
      method: "POST",
      body: { role },
    }),
  );
}

export async function revokeRole(publicId: string, role: string): Promise<AdminUser> {
  return parseUser(
    await adminRequest(`${userPath(publicId)}/roles/${encodeId(role)}`, {
      method: "DELETE",
    }),
  );
}

export const GRANTABLE_ROLES = ["cook", "driver", "support", "admin"] as const;

export function userTitle(name: string | null, phone: string): string {
  return name?.trim() || phone;
}
