import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { z } from "zod";

// Aqui o cliente fala HTTP de verdade (sem a API simulada), com o fetch trocado por um falso.
jest.mock("@/config/env", () => ({
  env: { apiMock: false, apiBasePath: "/api" },
  SESSION_COOKIE: "assessoria_session",
}));

const fetchMock = jest.fn<typeof fetch>();
/** Opções da chamada n ao fetch, com os headers como objeto simples (é assim que o cliente monta). */
const callInit = (n = 0) => fetchMock.mock.calls[n][1] as RequestInit & { headers: Record<string, string> };
const originalFetch = globalThis.fetch;
const mockNavigate = jest.fn();
jest.mock("@/lib/browser", () => ({ navigateTo: (url: string) => mockNavigate(url) }));

// Carregados depois dos jest.mock acima (o next/jest não move os jest.mock para o topo).
const { api } = jest.requireActual<typeof import("@/lib/api/client")>("@/lib/api/client");
const { ApiError } = jest.requireActual<typeof import("@/lib/api/errors")>("@/lib/api/errors");

function reply(status: number, body?: unknown) {
  return Promise.resolve({
    status,
    ok: status >= 200 && status < 300,
    json: () => (body === undefined ? Promise.reject(new Error("sem corpo")) : Promise.resolve(body)),
  } as Response);
}

beforeEach(() => {
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  window.history.replaceState(null, "", "/conversas?f=1");
});

afterEach(() => {
  fetchMock.mockReset();
  mockNavigate.mockReset();
  globalThis.fetch = originalFetch;
});

describe("cliente HTTP", () => {
  it("monta a URL com query, manda JSON com cookie e valida a resposta", async () => {
    fetchMock.mockReturnValueOnce(reply(200, { ok: true }));
    const data = await api.post(
      "/coisas",
      { a: 1 },
      { query: { page: 2, skip: undefined }, schema: z.object({ ok: z.boolean() }) },
    );
    expect(data).toEqual({ ok: true });
    const [url] = fetchMock.mock.calls[0];
    const init = callInit();
    expect(String(url)).toBe("http://localhost/api/coisas?page=2");
    expect(init).toMatchObject({ method: "POST", credentials: "include", body: '{"a":1}' });
    expect(init.headers["Content-Type"]).toBe("application/json");
  });

  it("envia FormData sem Content-Type e aceita 204", async () => {
    fetchMock.mockReturnValueOnce(reply(204));
    const form = new FormData();
    form.set("file", new Blob(["x"]), "a.txt");
    await expect(api.put("/upload", form)).resolves.toBeUndefined();
    expect(callInit().headers["Content-Type"]).toBeUndefined();
    expect(callInit().body).toBe(form);
  });

  it("transforma erro em ApiError e manda para o login no 401", async () => {
    fetchMock.mockReturnValueOnce(reply(422, { code: "invalid", message: "Campo inválido", detail: [{ loc: "x" }] }));
    const error = (await api.get("/x").catch((e: unknown) => e)) as InstanceType<typeof ApiError>;
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 422, code: "invalid", message: "Campo inválido" });
    expect(error.details).toEqual([{ loc: "x" }]);

    fetchMock.mockReturnValueOnce(reply(401, {}));
    await expect(api.patch("/x", {})).rejects.toMatchObject({ isUnauthorized: true });
    expect(mockNavigate).toHaveBeenCalledWith("/login?next=%2Fconversas%3Ff%3D1");

    // No próprio login, o 401 é só "senha errada": não redireciona.
    mockNavigate.mockReset();
    fetchMock.mockReturnValueOnce(reply(401));
    await expect(api.delete("/auth/login")).rejects.toBeInstanceOf(ApiError);
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
