/**
 * Cabeçalhos de segurança do painel e a trava do modo simulado.
 *
 * Usado pelo next.config.ts. Fica em src/ para ter teste e cobertura como o resto.
 */

export type Header = { key: string; value: string };

/**
 * Content-Security-Policy do painel.
 *
 * - `script-src` aceita 'unsafe-inline' porque o Next injeta scripts inline na hidratação e o tema é
 *   aplicado por um script inline antes da primeira pintura. Trocar por nonce exige renderização
 *   dinâmica em todas as páginas; fica para quando o painel tiver conteúdo de terceiros.
 *   Mesmo assim, nenhum script de outro domínio carrega.
 * - `frame-ancestors 'none'`: ninguém embute o painel num iframe (clickjacking).
 * - `connect-src 'self'`: o navegador só fala com /api do próprio domínio (o Next repassa ao FastAPI).
 * - Em desenvolvimento, o Next precisa de eval e WebSocket para o recarregamento ao vivo.
 */
export function contentSecurityPolicy(dev: boolean): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'", ...(dev ? ["'unsafe-eval'"] : [])],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:"],
    "font-src": ["'self'", "data:"],
    "connect-src": ["'self'", ...(dev ? ["ws:", "wss:"] : [])],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };
  const policy = Object.entries(directives).map(([name, values]) => `${name} ${values.join(" ")}`);
  if (!dev) policy.push("upgrade-insecure-requests");
  return policy.join("; ");
}

/** Cabeçalhos aplicados a todas as rotas. HSTS só em produção (em localhost travaria o http). */
export function securityHeaders(dev: boolean): Header[] {
  const headers: Header[] = [
    { key: "Content-Security-Policy", value: contentSecurityPolicy(dev) },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ];
  if (!dev) {
    headers.push({ key: "Strict-Transport-Security", value: "max-age=31536000" });
  }
  return headers;
}

/**
 * O modo simulado pula a checagem de sessão e mostra a empresa fictícia. Num build de produção, só
 * passa com ALLOW_MOCK_IN_PRODUCTION=true (uma demonstração pública, de propósito). Sem isso, uma
 * variável esquecida no deploy subiria a demonstração no lugar do sistema real.
 */
export function assertMockAllowed(env: Record<string, string | undefined>, production: boolean): void {
  if (!production || env.NEXT_PUBLIC_API_MOCK !== "true") return;
  if (env.ALLOW_MOCK_IN_PRODUCTION === "true") return;
  throw new Error(
    "NEXT_PUBLIC_API_MOCK=true num build de produção. Use NEXT_PUBLIC_API_MOCK=false com API_URL " +
      "apontando para o FastAPI, ou ALLOW_MOCK_IN_PRODUCTION=true se a intenção é publicar a demonstração.",
  );
}
