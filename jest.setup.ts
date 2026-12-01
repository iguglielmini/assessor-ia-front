import { cleanup } from "@testing-library/react";
import { afterEach, jest } from "@jest/globals";
import "@testing-library/jest-dom/jest-globals";
import { deserialize, serialize } from "node:v8";

import { navigation } from "./tests/support/navigation";

// Padrão: cliente HTTP de verdade. Testes de tela ligam a API simulada com import "@test/mock-api".
process.env.NEXT_PUBLIC_API_MOCK = "false";

// next/navigation não existe fora do Next: os testes usam um roteador falso que registra as navegações.
jest.mock("next/navigation", () => navigation.module);

if (typeof globalThis.structuredClone !== "function") {
  globalThis.structuredClone = <T>(value: T) => deserialize(serialize(value)) as T;
}

// APIs do navegador que o jsdom não tem e o Radix e as telas usam (testes em ambiente node pulam isto).
if (typeof window !== "undefined") {
  globalThis.ResizeObserver ??= class implements ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
  Element.prototype.scrollIntoView ??= function scrollIntoView() {};
  Element.prototype.scrollTo ??= function scrollTo() {};
  Element.prototype.hasPointerCapture ??= () => false;
  Element.prototype.releasePointerCapture ??= () => {};
  Element.prototype.setPointerCapture ??= () => {};
}

afterEach(() => {
  cleanup();
  navigation.reset();
  if (typeof sessionStorage !== "undefined") sessionStorage.clear();
});
