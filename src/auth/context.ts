import { createContext, useContext } from "react";
import type { Session } from "../api/client.ts";
import type { StaffProfile } from "./me.ts";

export type AuthContextValue = {
  session: Session | null;
  profile: StaffProfile | null;
  profileError: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return value;
}
