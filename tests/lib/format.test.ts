import { describe, expect, it } from "@jest/globals";

import { formatCurrency, formatRelative, formatTime, waitingText } from "@/lib/format";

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

  it("descreve o tempo de espera de quem está na fila", () => {
    expect(waitingText("Esperando", new Date(now - 20_000).toISOString(), now)).toBe("Esperando agora");
    expect(waitingText("Na fila", new Date(now - 6 * 60_000).toISOString(), now)).toBe("Na fila há 6 min");
    expect(waitingText("Esperando", "2026-11-28T15:00:00.000Z", now)).toBe("Esperando desde 28/11");
  });
});
