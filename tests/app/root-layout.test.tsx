import "@test/mock-api";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "@jest/globals";

// O next/jest já troca next/font por um falso que devolve a classe "variable".
import RootLayout, { metadata } from "@/app/layout";

describe("layout raiz", () => {
  it("define idioma, fontes e o título padrão", () => {
    const html = renderToStaticMarkup(
      <RootLayout params={Promise.resolve({})}>
        <p>oi</p>
      </RootLayout>,
    );
    expect(html).toContain('lang="pt-BR"');
    expect(html).toMatch(/<html[^>]*class="[^"]*variable/);
    expect(metadata.title).toMatchObject({ default: "AssessorIA" });
  });
});
