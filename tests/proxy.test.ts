/**
 * @jest-environment node
 */
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it } from "@jest/globals";

import { config, proxy } from "@/proxy";

const request = (path: string, cookie?: string) =>
  new NextRequest(new URL(path, "http://localhost:3000"), { headers: cookie ? { cookie } : {} });

const original = process.env.NEXT_PUBLIC_API_MOCK;
afterEach(() => {
  process.env.NEXT_PUBLIC_API_MOCK = original;
});

describe("proxy (checagem otimista de sessão)", () => {
  it("manda para o login quem não tem cookie, guardando para onde ia", () => {
    process.env.NEXT_PUBLIC_API_MOCK = "false";
    const res = proxy(request("/conversas?f=1"));
    expect(res.headers.get("location")).toBe("http://localhost:3000/login?next=%2Fconversas%3Ff%3D1");
  });

  it("deixa passar quem tem sessão e tira do login quem já entrou", () => {
    process.env.NEXT_PUBLIC_API_MOCK = "false";
    expect(proxy(request("/painel", "assessoria_session=abc")).headers.get("location")).toBeNull();
    expect(proxy(request("/login", "assessoria_session=abc")).headers.get("location")).toBe(
      "http://localhost:3000/conversas",
    );
    expect(proxy(request("/login")).headers.get("location")).toBeNull();
  });

  it("não faz nada com a API simulada e ignora arquivos estáticos", () => {
    process.env.NEXT_PUBLIC_API_MOCK = "true";
    expect(proxy(request("/painel")).headers.get("location")).toBeNull();
    expect(config.matcher[0]).toContain("_next/static");
  });
});
