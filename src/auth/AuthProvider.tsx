import { useCallback, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ApiError,
  clearSession,
  loginRequest,
  logoutRequest,
  readSession,
  type Session,
} from "../api/client.ts";
import { text } from "../copy.ts";
import { fetchStaffProfile, isAdmin, type StaffProfile } from "./me.ts";
import { AuthContext } from "./context.ts";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => readSession());
  const [signedIn, setSignedIn] = useState<StaffProfile | null>(null);

  const me = useQuery({
    queryKey: ["admin", "me", session?.token ?? ""],
    queryFn: ({ signal }) => fetchStaffProfile(signal),
    enabled: session !== null && signedIn === null,
    retry: false,
  });

  const restored = me.data ?? null;
  const profile = signedIn ?? (restored && isAdmin(restored) ? restored : null);
  const forbidden =
    (me.isError && me.error instanceof ApiError && me.error.status === 403) ||
    (restored !== null && !isAdmin(restored));

  if (session && forbidden) {
    clearSession();
    setSession(null);
    setSignedIn(null);
  }

  const login = useCallback(async (username: string, password: string) => {
    const next = await loginRequest(username, password);
    try {
      const staff = await fetchStaffProfile();
      if (!isAdmin(staff)) {
        clearSession();
        setSession(null);
        setSignedIn(null);
        throw new ApiError(text("notAdmin"), 403);
      }
      setSession(next);
      setSignedIn(staff);
    } catch (error) {
      clearSession();
      setSession(null);
      setSignedIn(null);
      if (error instanceof ApiError && error.status === 403) {
        throw new ApiError(error.message === text("notAdmin") ? error.message : text("notAdmin"), 403);
      }
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    await logoutRequest();
    clearSession();
    setSession(null);
    setSignedIn(null);
  }, []);

  const profileError =
    me.isError && !forbidden && me.error instanceof Error
      ? me.error.message
      : restored && !isAdmin(restored)
        ? text("notAdmin")
        : null;

  return (
    <AuthContext.Provider value={{ session, profile, profileError, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
