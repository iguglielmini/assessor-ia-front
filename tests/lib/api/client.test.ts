import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";

const response = (status: number, body?: unknown) =>
  ({
    status,
    ok: status >= 200 && status < 300,
    json: async () => body,
  }) as Response;

const fetchMock = jest.fn<typeof fetch>();
const originalFetch = globalThis.fetch;

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
});

afterEach(() => {
  if (originalFetch) globalThis.fetch = originalFetch;
  else Reflect.deleteProperty(globalThis, "fetch");
});

describe("cliente HTTP da API", () => {
  it("envia credenciais, query string e valida a resposta", async () => {
    fetchMock.mockResolvedValue(response(200, { count: 3 }));
    const result = await apiRequest("/reports/live", {
      query: { period: "7d", omitted: undefined },
      schema: z.object({ count: z.number() }),
    });

    expect(result).toEqual({ count: 3 });
    const [url, options] = fetchMock.mock.calls[0] as [URL, RequestInit];
    expect(url.pathname).toBe("/api/reports/live");
    expect(url.searchParams.get("period")).toBe("7d");
    expect(url.searchParams.has("omitted")).toBe(false);
    expect(options.credentials).toBe("include");
  });

  it("serializa JSON e deixa o boundary de multipart para o browser", async () => {
    fetchMock.mockResolvedValue(response(200, {}));
    await apiRequest("/team/members", { method: "POST", body: { name: "Ana" } });
    const [, jsonOptions] = fetchMock.mock.calls[0] as [URL, RequestInit];
    expect(jsonOptions.headers).toEqual({ Accept: "application/json", "Content-Type": "application/json" });
    expect(jsonOptions.body).toBe(JSON.stringify({ name: "Ana" }));

    const form = new FormData();
    form.append("file", new File(["texto"], "guia.txt"));
    await apiRequest("/documents", { method: "POST", body: form });
    const [, formOptions] = fetchMock.mock.calls[1] as [URL, RequestInit];
    expect(formOptions.headers).toEqual({ Accept: "application/json" });
    expect(formOptions.body).toBe(form);
  });

  it("retorna undefined em 204 e transforma erros HTTP em ApiError", async () => {
    fetchMock
      .mockResolvedValueOnce(response(204))
      .mockResolvedValueOnce(response(403, { code: "forbidden", message: "Sem acesso" }));
    await expect(apiRequest("/auth/logout", { method: "POST" })).resolves.toBeUndefined();
    await expect(apiRequest("/reports/live")).rejects.toMatchObject({
      status: 403,
      code: "forbidden",
      message: "Sem acesso",
    } satisfies Partial<ApiError>);
  });

  it("falha explicitamente quando a resposta não respeita o schema", async () => {
    fetchMock.mockResolvedValue(response(200, { count: "três" }));

    await expect(apiRequest("/reports/live", { schema: z.object({ count: z.number() }) })).rejects.toThrow();
  });
});
