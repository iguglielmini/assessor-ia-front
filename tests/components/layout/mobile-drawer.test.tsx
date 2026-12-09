import "@test/mock-api";
import { screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";

import AppLayout from "@/app/(app)/layout";
import { navigation } from "@test/navigation";
import { renderApp } from "@test/render";

import { useUiStore } from "@/stores/ui-store";

// Celular: abaixo de lg o menu é uma gaveta.
const original = window.matchMedia;
beforeEach(() => {
  useUiStore.getState().setMobileNavOpen(false);
  window.matchMedia = jest.fn((query: string) => ({
    matches: true,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});
afterEach(() => {
  window.matchMedia = original;
});

describe("menu do celular", () => {
  it("fechado fica fora do Tab; aberto é um diálogo que fecha com Esc e devolve o foco", async () => {
    navigation.setPath("/conversas");
    const { user } = await renderApp(
      <AppLayout params={Promise.resolve({})}>
        <p>conteúdo</p>
      </AppLayout>,
      { as: "carlos" },
    );

    const opener = await screen.findByRole("button", { name: "Abrir menu" });
    expect(document.getElementById("menu-principal")).toHaveAttribute("inert");

    await user.click(opener);
    const drawer = await screen.findByRole("dialog", { name: "Menu" });
    expect(drawer).not.toHaveAttribute("inert");
    await waitFor(() => expect(drawer).toContainElement(document.activeElement as HTMLElement));

    await user.keyboard("{Escape}");
    expect(useUiStore.getState().mobileNavOpen).toBe(false);
    await waitFor(() => expect(opener).toHaveFocus());
  });
});
