import { describe, expect, it } from "@jest/globals";

import { assertMockAllowed, contentSecurityPolicy, securityHeaders } from "@/config/security";

const header = (dev: boolean, key: string) => securityHeaders(dev).find((h) => h.key === key)?.value;

describe("cabeçalhos de segurança", () => {
  it("em produção: CSP sem eval, sem iframe e com HSTS", () => {
    const csp = contentSecurityPolicy(false);
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("connect-src 'self';");
    expect(csp).toContain("upgrade-insecure-requests");
    expect(csp).not.toContain("unsafe-eval");
    expect(header(false, "Content-Security-Policy")).toBe(csp);
    expect(header(false, "X-Frame-Options")).toBe("DENY");
    expect(header(false, "X-Content-Type-Options")).toBe("nosniff");
    expect(header(false, "Strict-Transport-Security")).toMatch(/^max-age=\d+$/);
  });

  it("em desenvolvimento: libera eval e WebSocket do recarregamento e não manda HSTS", () => {
    const csp = contentSecurityPolicy(true);
    expect(csp).toContain("'unsafe-eval'");
    expect(csp).toContain("connect-src 'self' ws: wss:");
    expect(csp).not.toContain("upgrade-insecure-requests");
    expect(header(true, "Strict-Transport-Security")).toBeUndefined();
  });
});

describe("trava do modo simulado", () => {
  it("recusa o mock num build de produção, a não ser que a demonstração seja de propósito", () => {
    expect(() => assertMockAllowed({ NEXT_PUBLIC_API_MOCK: "true" }, true)).toThrow(/ALLOW_MOCK_IN_PRODUCTION/);
    expect(() =>
      assertMockAllowed({ NEXT_PUBLIC_API_MOCK: "true", ALLOW_MOCK_IN_PRODUCTION: "true" }, true),
    ).not.toThrow();
    expect(() => assertMockAllowed({ NEXT_PUBLIC_API_MOCK: "false" }, true)).not.toThrow();
    expect(() => assertMockAllowed({ NEXT_PUBLIC_API_MOCK: "true" }, false)).not.toThrow();
  });
});
