/**
 * Variáveis de ambiente lidas num lugar só.
 *
 * NEXT_PUBLIC_API_MOCK=true faz o front usar a API simulada em src/lib/api/mock,
 * para a Pessoa A avançar nas telas antes de os endpoints do FastAPI existirem.
 */
export const env = {
  apiMock: process.env.NEXT_PUBLIC_API_MOCK === "true",
  /** Prefixo que o navegador chama. O next.config.ts reescreve /api/* para o FastAPI. */
  apiBasePath: "/api",
} as const;

/** Nome do cookie httpOnly que o FastAPI grava no login. */
export const SESSION_COOKIE = "assessoria_session";
