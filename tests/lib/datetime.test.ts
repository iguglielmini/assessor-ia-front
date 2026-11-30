import { describe, expect, it } from "@jest/globals";

import { formatZoned, isoToZonedInput, zonedInputToIso } from "@/lib/datetime";

describe("datas no fuso da empresa", () => {
  it("meia-noite em São Paulo é 03:00 UTC", () => {
    expect(zonedInputToIso("2026-11-27T00:00", "America/Sao_Paulo")).toBe("2026-11-27T03:00:00.000Z");
  });

  it("ida e volta mantém o valor digitado", () => {
    const iso = zonedInputToIso("2026-12-02T18:30", "America/Manaus")!;
    expect(isoToZonedInput(iso, "America/Manaus")).toBe("2026-12-02T18:30");
  });

  it("campo vazio vira null", () => {
    expect(zonedInputToIso("", "America/Sao_Paulo")).toBeNull();
    expect(isoToZonedInput(null, "America/Sao_Paulo")).toBe("");
  });

  it("formata no fuso da empresa, não no do navegador", () => {
    expect(formatZoned("2026-11-27T03:00:00.000Z", "America/Sao_Paulo")).toBe("27/11/2026, 00:00");
  });
});
