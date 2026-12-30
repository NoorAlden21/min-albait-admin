import { adminRequest } from "../api/client.ts";
import { isRecord, readNullableString, readString, readStringArray, unexpected } from "../api/parse.ts";

export type StaffProfile = {
  publicId: string;
  phone: string;
  name: string | null;
  locale: string;
  roles: string[];
};

export function parseStaffProfile(body: unknown): StaffProfile {
  if (!isRecord(body)) unexpected();
  return {
    publicId: readString(body.public_id),
    phone: readString(body.phone),
    name: readNullableString(body.name),
    locale: readString(body.locale),
    roles: readStringArray(body.roles),
  };
}

export async function fetchStaffProfile(signal?: AbortSignal): Promise<StaffProfile> {
  return parseStaffProfile(await adminRequest("/me", { signal }));
}

export function isAdmin(profile: StaffProfile): boolean {
  return profile.roles.includes("admin");
}
