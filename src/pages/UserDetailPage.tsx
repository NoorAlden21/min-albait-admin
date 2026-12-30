import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { BackLink } from "../components/BackLink.tsx";
import { ConfirmModal } from "../components/ConfirmModal.tsx";
import { Fact, Facts, Ltr, Panel } from "../components/Facts.tsx";
import {
  cellText,
  errorText,
  fieldClass,
  listedAt,
  primaryButtonClass,
  secondaryButtonClass,
} from "../components/table.ts";
import { choice } from "../copy.ts";
import { useT } from "../i18n.ts";
import { fetchUser, GRANTABLE_ROLES, grantRole, revokeRole, userTitle } from "./users.ts";

export function UserDetailPage() {
  const { t } = useT();
  const { publicId = "" } = useParams();
  const queryClient = useQueryClient();
  const [role, setRole] = useState<(typeof GRANTABLE_ROLES)[number]>("cook");
  const [revoke, setRevoke] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ["admin", "users", publicId],
    queryFn: ({ signal }) => fetchUser(publicId, signal),
    enabled: publicId !== "",
  });

  const grant = useMutation({
    mutationFn: () => grantRole(publicId, role),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
  });

  const revokeMutation = useMutation({
    mutationFn: (value: string) => revokeRole(publicId, value),
    onSuccess: async () => {
      setRevoke(null);
      await queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
  });

  const user = query.data;

  return (
    <div className="space-y-4">
      <BackLink to="/users">{t("backToList")}</BackLink>
      <h1 className="text-2xl font-bold text-text-strong">
        {user ? userTitle(user.name, user.phone) : t("users")}
      </h1>
      {query.isError ? (
        <p role="alert" className="text-sm whitespace-pre-line">
          {errorText(query.error)}
        </p>
      ) : null}
      {query.isLoading ? <p className="text-sm text-muted">{t("loading")}</p> : null}
      {user ? (
        <>
          <Facts>
            <Fact label={t("name")}>{cellText(user.name)}</Fact>
            <Fact label={t("phone")}>
              <Ltr>{user.phone}</Ltr>
            </Fact>
            <Fact label={t("status")}>{user.isActive ? t("active") : t("banned")}</Fact>
            <Fact label={t("created")}>{listedAt(user.createdAt)}</Fact>
            <Fact label={t("roles")}>{user.roles.map((item) => choice(item)).join("، ")}</Fact>
            <Fact label={t("kitchen")}>
              {user.kitchen ? (
                <Link to={`/kitchens/${user.kitchen.publicId}`} className="font-semibold text-brand">
                  {user.kitchen.nameAr}
                </Link>
              ) : (
                t("noKitchen")
              )}
            </Fact>
          </Facts>
          <Panel title={t("grantRole")}>
            <form
              className="flex flex-wrap items-end gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                grant.mutate();
              }}
            >
              <label className="text-sm font-semibold">
                {t("role")}
                <select
                  value={role}
                  onChange={(event) =>
                    setRole(event.target.value as (typeof GRANTABLE_ROLES)[number])
                  }
                  className={fieldClass}
                >
                  {GRANTABLE_ROLES.map((item) => (
                    <option key={item} value={item}>
                      {choice(item)}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" disabled={grant.isPending} className={primaryButtonClass}>
                {t("grantRole")}
              </button>
            </form>
            {grant.isError ? (
              <p role="alert" className="mt-3 text-sm whitespace-pre-line">
                {errorText(grant.error)}
              </p>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-2">
              {GRANTABLE_ROLES.filter((item) => user.roles.includes(item)).map((item) => (
                <button
                  key={item}
                  type="button"
                  className={secondaryButtonClass}
                  onClick={() => setRevoke(item)}
                >
                  {t("revokeRole")}: {choice(item)}
                </button>
              ))}
            </div>
          </Panel>
        </>
      ) : null}
      <ConfirmModal
        open={revoke !== null}
        title={t("revokeRole")}
        message={t("confirmRevoke")}
        confirmLabel={t("revokeRole")}
        cancelLabel={t("cancel")}
        pending={revokeMutation.isPending}
        error={revokeMutation.isError ? errorText(revokeMutation.error) : null}
        onCancel={() => setRevoke(null)}
        onConfirm={() => {
          if (revoke) revokeMutation.mutate(revoke);
        }}
      />
    </div>
  );
}
