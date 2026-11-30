import { describe, expect, it } from "@jest/globals";

import { formatCurrency, formatRelative, formatTime } from "@/lib/format";

describe("formatação para o painel", () => {
  const now = Date.parse("2026-11-30T15:00:00.000Z");

  it("formata valores monetários e horários no padrão pt-BR", () => {
    expect(formatCurrency(1234.5)).toContain("1.234,50");
    expect(formatTime("2026-11-30T15:00:00.000Z", "UTC")).toBe("15:00");
  });

  it("apresenta tempo relativo de forma determinística", () => {
    expect(formatRelative(new Date(now - 20_000).toISOString(), now)).toBe("agora");
    expect(formatRelative(new Date(now - 5 * 60_000).toISOString(), now)).toBe("há 5 min");
    expect(formatRelative(new Date(now - 2 * 60 * 60_000).toISOString(), now)).toBe("há 2 h");
    expect(formatRelative("2026-11-28T15:00:00.000Z", now)).toBe("28/11");
  });
});
