import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD, PHASE_PRODUCTION_SERVER } from "next/constants";

import { assertMockAllowed, securityHeaders } from "./src/config/security";

/**
 * O navegador sempre chama /api/* no mesmo domínio do front.
 * Aqui o Next repassa para o FastAPI, então o cookie de sessão é first-party
 * e não precisamos de CORS nem de SameSite=None.
 */
const apiUrl = process.env.API_URL ?? "http://localhost:8000";
const useMock = process.env.NEXT_PUBLIC_API_MOCK === "true";

const baseConfig: NextConfig = {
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

export default function nextConfig(phase: string): NextConfig {
  const production = phase === PHASE_PRODUCTION_BUILD || phase === PHASE_PRODUCTION_SERVER;
  assertMockAllowed(process.env, production);
  const dev = phase === PHASE_DEVELOPMENT_SERVER;
  return {
    ...baseConfig,
    async headers() {
      return [{ source: "/:path*", headers: securityHeaders(dev) }];
    },
  };
}
