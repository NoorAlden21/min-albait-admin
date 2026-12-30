import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./context.ts";

export function RequireAuth() {
  const { session } = useAuth();
  if (!session) return <Navigate to="/login" replace />;
  return <Outlet />;
}

export function GuestOnly() {
  const { session } = useAuth();
  if (session) return <Navigate to="/" replace />;
  return <Outlet />;
}

export function FallbackRedirect() {
  const { session } = useAuth();
  return <Navigate to={session ? "/" : "/login"} replace />;
}
