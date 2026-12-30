import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { errorText, listedAt, secondaryButtonClass } from "../components/table.ts";
import { useT } from "../i18n.ts";
import { fetchInbox, inboxTarget, markInboxRead } from "./inbox.ts";

export function InboxPage() {
  const { t } = useT();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["me", "notifications"],
    queryFn: ({ signal }) => fetchInbox(signal),
  });
  const mark = useMutation({
    mutationFn: (publicId: string) => markInboxRead(publicId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["me", "notifications"] });
    },
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-text-strong">{t("inbox")}</h1>
      {query.isError ? (
        <p role="alert" className="text-sm whitespace-pre-line">
          {errorText(query.error)}
        </p>
      ) : null}
      {query.isLoading ? <p className="text-sm text-muted">{t("loading")}</p> : null}
      {query.data?.length === 0 ? <p className="text-sm text-muted">{t("noResults")}</p> : null}
      <div className="space-y-3">
        {query.data?.map((item) => {
          const to = inboxTarget(item);
          return (
            <article key={item.publicId} className="rounded-card border border-border bg-surface p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-text-strong">{item.titleAr}</h2>
                  <p className="mt-1 text-sm text-text">{item.bodyAr}</p>
                  <p className="mt-2 text-sm text-muted">{listedAt(item.createdAt)}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {to ? (
                    <Link to={to} className={secondaryButtonClass}>
                      {item.titleAr}
                    </Link>
                  ) : null}
                  {!item.readAt ? (
                    <button
                      type="button"
                      className={secondaryButtonClass}
                      disabled={mark.isPending}
                      onClick={() => mark.mutate(item.publicId)}
                    >
                      {t("markRead")}
                    </button>
                  ) : null}
                </div>
              </div>
              {!item.readAt ? <p className="mt-2 text-sm text-brand">{t("unread")}</p> : null}
            </article>
          );
        })}
      </div>
      {mark.isError ? (
        <p role="alert" className="text-sm whitespace-pre-line">
          {errorText(mark.error)}
        </p>
      ) : null}
    </div>
  );
}
