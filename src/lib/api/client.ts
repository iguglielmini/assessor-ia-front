import type { ZodType } from "zod";

import { env } from "@/config/env";
import { routes } from "@/config/routes";

import { ApiError, type ApiErrorBody } from "./errors";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type RequestOptions<T> = {
  method?: Method;
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
  signal?: AbortSignal;
  /** Valida a resposta contra o contrato combinado com o backend. */
  schema?: ZodType<T>;
};

/**
 * Único ponto de saída para o backend.
 *
 * - Envia o cookie de sessão (mesmo domínio, via rewrite do Next).
 *   A empresa vem da sessão no backend. O front nunca informa a empresa.
 * - Converte erros em ApiError e manda para o login em caso de 401.
 */
export async function apiRequest<T>(path: string, options: RequestOptions<T> = {}): Promise<T> {
  const { method = "GET", body, query, signal, schema } = options;

  const data = env.apiMock
    ? // Import dinâmico: o código da API simulada não entra no bundle quando o mock está desligado.
      await import("./mock").then(({ mockRequest }) => mockRequest({ method, path, body, query }))
    : await httpRequest({ method, path, body, query, signal });

  return schema ? schema.parse(data) : (data as T);
}

async function httpRequest(args: {
  method: Method;
  path: string;
  body?: unknown;
  query?: RequestOptions<unknown>["query"];
  signal?: AbortSignal;
}) {
  const url = new URL(`${env.apiBasePath}${args.path}`, window.location.origin);
  for (const [key, value] of Object.entries(args.query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }

  const isForm = args.body instanceof FormData;
  const headers: Record<string, string> = { Accept: "application/json" };
  // FormData (upload de arquivo) define o próprio Content-Type com o boundary.
  if (args.body !== undefined && !isForm) headers["Content-Type"] = "application/json";

  const response = await fetch(url, {
    method: args.method,
    headers,
    body: args.body === undefined ? undefined : isForm ? (args.body as FormData) : JSON.stringify(args.body),
    credentials: "include",
    signal: args.signal,
  });

  if (response.status === 204) return undefined;

  const payload = (await response.json().catch(() => ({}))) as unknown;

  if (!response.ok) {
    const error = new ApiError(response.status, payload as ApiErrorBody);
    if (error.isUnauthorized && !args.path.startsWith("/auth/")) redirectToLogin();
    throw error;
  }

  return payload;
}

function redirectToLogin() {
  const next = window.location.pathname + window.location.search;
  // Fora do React não há router. O recarregamento completo também limpa caches e stores da sessão vencida.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign(`${routes.login}?next=${encodeURIComponent(next)}`);
}

/** Atalhos usados pelos módulos de cada feature. */
export const api = {
  get: <T>(path: string, options?: Omit<RequestOptions<T>, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions<T>, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "POST", body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions<T>, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "PATCH", body }),
  put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions<T>, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "PUT", body }),
  delete: <T>(path: string, options?: Omit<RequestOptions<T>, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "DELETE" }),
};
