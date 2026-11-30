import { NextResponse, type NextRequest } from "next/server";

import { SESSION_COOKIE } from "@/config/env";
import { publicPaths, routes } from "@/config/routes";

/**
 * Checagem otimista: só confere se o cookie de sessão existe.
 * Quem valida a sessão de verdade é o FastAPI em cada chamada; um cookie
 * vencido volta 401 e o cliente HTTP manda para o login.
 */
export function proxy(request: NextRequest) {
  if (process.env.NEXT_PUBLIC_API_MOCK === "true") return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  const isPublic = publicPaths.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const hasSession = request.cookies.has(SESSION_COOKIE);

  if (!isPublic && !hasSession) {
    const url = new URL(routes.login, request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }

  if (pathname === routes.login && hasSession) {
    return NextResponse.redirect(new URL(routes.conversations, request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Ignora a API, arquivos estáticos e imagens.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
