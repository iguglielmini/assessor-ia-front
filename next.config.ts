import type { NextConfig } from "next";

/**
 * O navegador sempre chama /api/* no mesmo domínio do front.
 * Aqui o Next repassa para o FastAPI, então o cookie de sessão é first-party
 * e não precisamos de CORS nem de SameSite=None.
 */
const apiUrl = process.env.API_URL ?? "http://localhost:8000";
const useMock = process.env.NEXT_PUBLIC_API_MOCK === "true";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    // O painel é autenticado e busca dados no navegador (TanStack Query), então as páginas
    // não têm o que pré-renderizar no servidor. A validação de navegação instantânea só roda
    // nos segmentos que declararem `export const instant` explicitamente.
    instantInsights: { validationLevel: "manual-warning" },
    // Com proxy.ts, o Next limita o corpo dos pedidos a 10 MB. O upload de conhecimento aceita até 20 MB.
    proxyClientMaxBodySize: "21mb",
  },
  async redirects() {
    // A raiz só leva para a caixa de conversas. Feito aqui, sem renderizar página nenhuma.
    return [{ source: "/", destination: "/conversas", permanent: false }];
  },
  async rewrites() {
    if (useMock) return [];
    return [{ source: "/api/:path*", destination: `${apiUrl}/:path*` }];
  },
};

export default nextConfig;
