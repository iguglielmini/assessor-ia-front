import { describe, expect, it } from "@jest/globals";

import { delta, formatCompact, formatDuration, formatInt, formatMs, formatPercent } from "@/features/reports/format";

describe("formatação dos indicadores", () => {
  it("formata proporções e variações", () => {
    expect(formatPercent(0.876)).toBe("88%");
    expect(delta(120, 100)).toBe(0.2);
    expect(delta(0, 0)).toBeNull();
    expect(formatInt(1234)).toBe("1.234");
    expect(formatCompact(1200)).toMatch(/1,2\s?mil/i);
  });

  it("formata durações e latências em milissegundos ou segundos", () => {
    expect(formatDuration(42.4)).toBe("42 s");
    expect(formatDuration(120)).toBe("2 min");
    expect(formatDuration(125)).toBe("2 min 5 s");
    expect(formatMs(999)).toBe("999 ms");
    expect(formatMs(1250)).toBe("1,3 s");
  });
});
