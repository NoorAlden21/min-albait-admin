import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { navGroups } from "../nav.ts";
import { useAuth } from "../auth/context.ts";
import { text, type CopyKey } from "../copy.ts";
import { useT } from "../i18n.ts";
import { NavIcon } from "./NavIcon.tsx";

const groupKey: Record<string, CopyKey> = {
  Home: "groupHome",
  People: "groupPeople",
  Kitchens: "groupKitchens",
  Catalog: "groupCatalog",
  Locations: "groupLocations",
  Wallet: "groupWallet",
  Support: "groupSupport",
};

const itemKey: Record<string, CopyKey> = {
  "/": "navOverview",
  "/inbox": "navInbox",
  "/users": "navUsers",
  "/kitchens": "navKitchens",
  "/orders": "navOrders",
  "/dish-categories": "navDishCategories",
  "/cuisines": "navCuisines",
  "/cities": "navCities",
  "/topups": "navTopups",
  "/payment-methods": "navPaymentMethods",
  "/reports": "navReports",
  "/report-categories": "navReportCategories",
};

export function AdminLayout() {
  const { session, profile, profileError, logout } = useAuth();
  const { locale, setLocale, t } = useT();
  const navigate = useNavigate();
  const location = useLocation();
  const route = `${location.pathname}${location.search}`;
  const [seenRoute, setSeenRoute] = useState(route);
  const [open, setOpen] = useState(false);

  if (seenRoute !== route) {
    setSeenRoute(route);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function onLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  if (!session) return null;
  if (!profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-page px-4">
        {profileError ? (
          <div className="max-w-md">
            <p role="alert" className="text-sm whitespace-pre-line text-text-strong">
              {profileError}
            </p>
            <button
              type="button"
              onClick={() => void onLogout()}
              className="mt-4 rounded-control border border-border bg-surface px-3 py-1.5 text-sm font-semibold text-text"
            >
              {t("logOut")}
            </button>
          </div>
        ) : (
          <p className="text-sm text-muted">{t("loading")}</p>
        )}
      </div>
    );
  }

  const who = profile.name?.trim() || profile.phone;

  return (
    <div className="flex min-h-screen bg-page text-text">
      {open ? (
        <button
          type="button"
          aria-label={t("closeMenu")}
          className="fixed inset-0 z-30 bg-text-strong/40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      ) : null}
      <aside
        id="admin-nav"
        className={[
          "fixed inset-y-0 start-0 z-40 flex w-64 shrink-0 flex-col border-e border-border bg-surface transition-transform lg:sticky lg:top-0 lg:h-screen",
          open ? "" : "admin-nav-closed",
        ].join(" ")}
      >
        <div className="border-b border-border px-5 py-5">
          <p className="text-lg font-bold text-text-strong">{t("appName")}</p>
          <p className="text-sm text-muted">{t("admin")}</p>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-2">
          {navGroups.map((group) => (
            <div key={group.label} className="mb-2">
              <p className="px-3 pt-4 pb-2 text-[11px] font-semibold tracking-wider text-muted uppercase">
                {text(groupKey[group.label] ?? "groupHome")}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === "/"}
                      onClick={() => setOpen(false)}
                      className={({ isActive }) =>
                        [
                          "flex items-center gap-2.5 rounded-control px-3 py-2 text-sm",
                          isActive ? "bg-tint font-semibold text-brand" : "text-text hover:bg-tint",
                        ].join(" ")
                      }
                    >
                      <NavIcon to={item.to} />
                      {text(itemKey[item.to] ?? "navOverview")}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-border bg-surface px-4 py-3 lg:px-6">
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-border lg:hidden"
            aria-label={open ? t("closeMenu") : t("openMenu")}
            aria-expanded={open}
            aria-controls="admin-nav"
            onClick={() => setOpen((value) => !value)}
          >
            <MenuIcon />
          </button>
          <div className="ms-auto flex min-w-0 items-center gap-3">
            <span className="truncate text-sm text-text">{who}</span>
            <div className="flex shrink-0 overflow-hidden rounded-control border border-border">
              <button
                type="button"
                onClick={() => setLocale("ar")}
                className={localeButton(locale === "ar")}
              >
                العربية
              </button>
              <button
                type="button"
                onClick={() => setLocale("en")}
                className={localeButton(locale === "en")}
              >
                English
              </button>
            </div>
            <button
              type="button"
              onClick={() => void onLogout()}
              className="shrink-0 rounded-control border border-border bg-surface px-3 py-1.5 text-sm font-semibold text-text"
            >
              {t("logOut")}
            </button>
          </div>
        </header>
        <main className="min-w-0 flex-1 px-4 py-6 lg:px-6 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function localeButton(active: boolean): string {
  return [
    "px-2 py-1 text-sm font-semibold",
    active ? "bg-tint text-brand" : "bg-surface text-text",
  ].join(" ");
}

function MenuIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M2 4.5h14M2 9h14M2 13.5h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
