/**
 * Fetch client for the Min Al-Bait API.
 *
 * Login is POST /admin/login. The token is json.token, or json.access_token.
 * A stored token is sent as Authorization: Bearer on authenticated requests.
 * A 401 on an authenticated request clears the stored token and opens /login.
 * Every request sends Accept-Language as ar or en.
 */

import { text } from "../copy.ts";
import { readLocale } from "../locale.ts";

const TOKEN_KEY = "minalbait.access_token";

export type Session = {
  token: string;
};

export class ApiError extends Error {
  readonly status: number;
  readonly details: string[];

  constructor(message: string, status: number, details: string[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

type JsonRequest = {
  method?: string;
  body?: unknown;
  signal?: AbortSignal;
  auth: boolean;
};

function configuredApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL?.trim();
  const base =
    configured && configured.length > 0
      ? configured
      : "https://min-albait.onrender.com/api/v1";
  return base.replace(/\/+$/, "");
}

function apiBaseUrl(): string {
  const base = configuredApiBaseUrl();
  if (import.meta.env.DEV && /^https?:\/\//i.test(base)) {
    return new URL(base).pathname.replace(/\/+$/, "") || "";
  }
  return base;
}

function apiUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${apiBaseUrl()}${normalized}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function accessTokenFrom(body: Record<string, unknown>): string | null {
  if (typeof body.token === "string" && body.token.trim()) return body.token.trim();
  if (typeof body.access_token === "string" && body.access_token.trim()) {
    return body.access_token.trim();
  }
  return null;
}

export function readSession(): Session | null {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;
    return { token };
  } catch {
    clearSession();
    return null;
  }
}

export function writeSession(session: Session): void {
  localStorage.setItem(TOKEN_KEY, session.token);
}

export function clearSession(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage can be unavailable. The in-memory session is cleared by the caller.
  }
}

export function fieldErrorLines(body: unknown): string[] {
  if (!isRecord(body) || !isRecord(body.errors)) return [];
  const lines: string[] = [];
  for (const value of Object.values(body.errors)) {
    if (typeof value === "string" && value.trim()) lines.push(value.trim());
    else if (Array.isArray(value)) {
      for (const item of value) {
        if (typeof item === "string" && item.trim()) lines.push(item.trim());
      }
    }
  }
  return lines;
}

function firstFieldError(body: unknown): string | null {
  return fieldErrorLines(body)[0] ?? null;
}

function failureMessage(body: unknown, fallback: string): string {
  if (!isRecord(body)) return fallback;
  const { message } = body;
  if (typeof message === "string" && message.trim()) return message;
  if (Array.isArray(message)) {
    const lines = message.filter(
      (item): item is string => typeof item === "string" && item.trim().length > 0,
    );
    if (lines.length > 0) return lines.join("\n");
  }
  return fallback;
}

function errorTextFromBody(body: unknown, status: number, fallback: string): string {
  if (status === 422) return firstFieldError(body) ?? failureMessage(body, fallback);
  return failureMessage(body, fallback);
}

async function readBody(response: Response): Promise<unknown> {
  const raw = await response.text();
  if (!raw) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

function applyApiHeaders(headers: Headers, auth: boolean) {
  headers.set("Accept", "application/json");
  headers.set("Accept-Language", readLocale());
  if (!auth) return;
  const token = readSession()?.token;
  if (token) headers.set("Authorization", `Bearer ${token}`);
}

async function send(
  path: string,
  init: JsonRequest,
): Promise<{ response: Response; body: unknown }> {
  const headers = new Headers();
  applyApiHeaders(headers, init.auth);
  if (init.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(apiUrl(path), {
      method: init.method ?? (init.body !== undefined ? "POST" : "GET"),
      headers,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      signal: init.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(text("couldNotReach"), 0);
  }

  return { response, body: await readBody(response) };
}

function expireSession(body: unknown): never {
  clearSession();
  window.location.replace("/login");
  throw new ApiError(failureMessage(body, text("sessionExpired")), 401);
}

export async function loginRequest(username: string, password: string): Promise<Session> {
  const { response, body } = await send("/admin/login", {
    method: "POST",
    body: { username, password },
    auth: false,
  });

  if (!response.ok) {
    throw new ApiError(
      errorTextFromBody(body, response.status, text("loginFailed")),
      response.status,
      fieldErrorLines(body),
    );
  }

  if (!isRecord(body)) {
    throw new ApiError(text("unexpected"), response.status);
  }

  const token = accessTokenFrom(body);
  if (!token) {
    throw new ApiError(text("unexpected"), response.status);
  }

  const session = { token };
  writeSession(session);
  return session;
}

export async function logoutRequest(): Promise<void> {
  try {
    await send("/auth/logout", { method: "POST", auth: true });
  } catch {
    // Local sign-out still happens if the network call fails.
  }
}

type AdminCall = {
  method?: string;
  body?: unknown;
  signal?: AbortSignal;
};

function readResult(response: Response, body: unknown, auth: boolean): unknown {
  if (auth && response.status === 401) expireSession(body);

  if (!response.ok) {
    throw new ApiError(
      errorTextFromBody(body, response.status, text("requestFailed")),
      response.status,
      fieldErrorLines(body),
    );
  }

  return body;
}

export async function publicRequest(path: string, init: AdminCall = {}): Promise<unknown> {
  const { response, body } = await send(path, { ...init, auth: false });
  return readResult(response, body, false);
}

export async function adminRequest(path: string, init: AdminCall = {}): Promise<unknown> {
  const { response, body } = await send(path, { ...init, auth: true });
  return readResult(response, body, true);
}

export async function adminFormRequest(
  path: string,
  method: string,
  form: FormData,
): Promise<unknown> {
  const headers = new Headers();
  applyApiHeaders(headers, true);

  let response: Response;
  try {
    response = await fetch(apiUrl(path), { method, headers, body: form });
  } catch {
    throw new ApiError(text("couldNotReach"), 0);
  }

  return readResult(response, await readBody(response), true);
}
