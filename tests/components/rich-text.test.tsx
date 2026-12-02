import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "@jest/globals";

import { parseRichText, RichText } from "@/components/ui/rich-text";

describe("RichText", () => {
  it("separa parágrafos, listas com marcador e numeradas", () => {
    const text = [
      "Para jogar de **assault**, fique atento:",
      "",
      "1. Equipamento obrigatório (seção 2)",
      "2. Potência de **1,50 J**",
      "   com DME de 0 m.",
      "",
      "- óculos balísticos",
      "* apito",
      "",
      "Confira sempre o briefing.",
      "Bom jogo!",
    ].join("\n");
    expect(parseRichText(text)).toEqual([
      { kind: "p", lines: ["Para jogar de **assault**, fique atento:"] },
      { kind: "ol", start: 1, items: ["Equipamento obrigatório (seção 2)", "Potência de **1,50 J** com DME de 0 m."] },
      { kind: "ul", items: ["óculos balísticos", "apito"] },
      { kind: "p", lines: ["Confira sempre o briefing.", "Bom jogo!"] },
    ]);

    render(<RichText text={text} />);
    expect(screen.getAllByRole("list")).toHaveLength(2);
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByText("assault").tagName).toBe("STRONG");
    expect(screen.getByText("1,50 J").tagName).toBe("STRONG");
  });

  it("lista numerada que não começa em 1 e texto sem formatação", () => {
    expect(parseRichText("3) terceiro\n4) quarto")).toEqual([{ kind: "ol", start: 3, items: ["terceiro", "quarto"] }]);
    expect(parseRichText("Linha única com * solto")).toEqual([{ kind: "p", lines: ["Linha única com * solto"] }]);
    expect(parseRichText("Texto\n- item")).toEqual([
      { kind: "p", lines: ["Texto"] },
      { kind: "ul", items: ["item"] },
    ]);
  });

  it("não interpreta HTML do texto", () => {
    const { container } = render(<RichText text={'<img src=x onerror="alert(1)"> **oi**'} />);
    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent).toContain('<img src=x onerror="alert(1)">');
  });
});
