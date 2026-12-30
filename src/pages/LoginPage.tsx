import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { ApiError } from "../api/client.ts";
import { text } from "../copy.ts";
import { useAuth } from "../auth/context.ts";
import { fieldClass, primaryButtonClass } from "../components/table.ts";
import { useT } from "../i18n.ts";

function loginErrorText(error: unknown): string {
  if (error instanceof ApiError || error instanceof Error) return error.message;
  return text("loginFailed");
}

export function LoginPage() {
  const { login } = useAuth();
  const { locale, setLocale, t } = useT();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const mutation = useMutation({
    mutationFn: (input: { username: string; password: string }) =>
      login(input.username, input.password),
    onSuccess: () => navigate("/", { replace: true }),
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutation.mutate({ username, password });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-4">
      <div className="w-full max-w-sm rounded-card border border-border bg-surface p-8">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-text-strong">{t("adminSignIn")}</h1>
          <div className="flex overflow-hidden rounded-control border border-border">
            <button
              type="button"
              onClick={() => setLocale("ar")}
              className={`px-2 py-1 text-sm font-semibold ${locale === "ar" ? "bg-tint text-brand" : "bg-surface text-text"}`}
            >
              العربية
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`px-2 py-1 text-sm font-semibold ${locale === "en" ? "bg-tint text-brand" : "bg-surface text-text"}`}
            >
              English
            </button>
          </div>
        </div>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block text-sm font-semibold text-text">
            {t("username")}
            <input
              type="text"
              name="username"
              autoComplete="username"
              required
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="block text-sm font-semibold text-text">
            {t("password")}
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={fieldClass}
            />
          </label>
          {mutation.isError ? (
            <p role="alert" className="text-sm whitespace-pre-line text-text-strong">
              {loginErrorText(mutation.error)}
            </p>
          ) : null}
          <button type="submit" disabled={mutation.isPending} className={`w-full ${primaryButtonClass}`}>
            {mutation.isPending ? t("signingIn") : t("signIn")}
          </button>
        </form>
      </div>
    </div>
  );
}
