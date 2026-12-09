import { render } from "@testing-library/react";
import { describe, expect, it } from "@jest/globals";

import { Tile, tileCells, tileSeed } from "@/components/ui/tile";
import { waitingMinutes } from "@/lib/format";

describe("azulejo dos assistentes", () => {
  it("o mesmo nome desenha sempre o mesmo azulejo, e nomes diferentes variam", () => {
    expect(tileCells("Vendas")).toEqual(tileCells(" vendas "));
    const names = ["Vendas", "Trocas", "Pós-venda", "Produtos", "Entregas", "Garantia"];
    const drawings = new Set(names.map((n) => JSON.stringify(tileCells(n))));
    expect(drawings.size).toBeGreaterThan(3);
  });

  it("a versão não muda o azulejo do assistente", () => {
    expect(tileSeed("Vendas v3")).toBe("Vendas");
    expect(tileSeed("Pós-venda")).toBe("Pós-venda");
  });

  it("é só decoração: fica fora da árvore de acessibilidade", () => {
    const { container } = render(<Tile seed="Vendas" size={24} />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg.querySelectorAll("g")).toHaveLength(4);
  });
});

describe("minutos de espera", () => {
  it("conta minutos inteiros e nunca fica negativo", () => {
    const now = Date.parse("2026-12-08T12:00:00Z");
    expect(waitingMinutes("2026-12-08T11:47:30Z", now)).toBe(12);
    expect(waitingMinutes("2026-12-08T12:05:00Z", now)).toBe(0);
  });
});
