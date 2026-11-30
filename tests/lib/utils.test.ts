import { describe, expect, it } from "@jest/globals";

import { cn, initials } from "@/lib/utils";

describe("utilitários de interface", () => {
  it("combina classes e resolve conflitos do Tailwind", () => {
    expect(cn("px-2 text-sm", false && "hidden", "px-4")).toBe("text-sm px-4");
  });

  it("gera no máximo duas iniciais e ignora espaços excedentes", () => {
    expect(initials("  marina   souza oliveira ")).toBe("MS");
    expect(initials("ana")).toBe("A");
    expect(initials("   ")).toBe("");
  });
});
