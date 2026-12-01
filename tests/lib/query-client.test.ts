import "@test/mock-api";
import { describe, expect, it, jest } from "@jest/globals";

jest.mock("sonner", () => ({ toast: { error: jest.fn(), success: jest.fn() } }));

// Carregados depois do jest.mock acima (o next/jest não move os jest.mock para o topo).
const { toast } = jest.requireMock<typeof import("sonner")>("sonner");
const { makeQueryClient } = jest.requireActual<typeof import("@/lib/query-client")>("@/lib/query-client");
const { ApiError } = jest.requireActual<typeof import("@/lib/api/errors")>("@/lib/api/errors");
const toastError = jest.mocked(toast.error);

describe("QueryClient do app", () => {
  it("não repete erro 4xx e tenta de novo até duas vezes em erro de servidor", () => {
    const retry = makeQueryClient().getDefaultOptions().queries!.retry as (n: number, e: unknown) => boolean;
    expect(retry(0, new ApiError(404))).toBe(false);
    expect(retry(0, new ApiError(500))).toBe(true);
    expect(retry(2, new ApiError(500))).toBe(false);
    expect(retry(0, new Error("rede"))).toBe(true);
  });

  it("avisa erro de mutation, exceto quando o erro aparece na própria tela", async () => {
    const client = makeQueryClient();
    const fail = () => Promise.reject(new ApiError(400, { message: "Deu ruim" }));
    const run = (options: object) =>
      client
        .getMutationCache()
        .build(client, { mutationFn: fail, ...options })
        .execute(undefined)
        .catch(() => {});

    await run({});
    expect(toastError).toHaveBeenCalledWith("Deu ruim");
    toastError.mockClear();
    await run({ meta: { inlineError: true } });
    await run({ onError: () => {} });
    expect(toastError).not.toHaveBeenCalled();
  });
});
