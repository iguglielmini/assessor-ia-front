import { jest } from "@jest/globals";

/** Roteador falso do Next para os testes: guarda a rota atual e as navegações feitas. */
const state = { pathname: "/", search: new URLSearchParams() };

const router = {
  push: jest.fn((href: string) => go(href)),
  replace: jest.fn((href: string) => go(href)),
  back: jest.fn(),
  forward: jest.fn(),
  refresh: jest.fn(),
  prefetch: jest.fn(),
};

function go(href: string) {
  const url = new URL(href, "http://localhost");
  state.pathname = url.pathname;
  state.search = url.searchParams;
}

export const navigation = {
  router,
  setPath(href: string) {
    go(href);
  },
  get pathname() {
    return state.pathname;
  },
  reset() {
    go("/");
    for (const fn of Object.values(router)) fn.mockClear();
  },
  module: {
    useRouter: () => router,
    usePathname: () => state.pathname,
    useSearchParams: () => state.search,
    redirect: jest.fn(),
    notFound: jest.fn(),
  },
};
