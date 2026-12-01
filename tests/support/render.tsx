import { QueryClientProvider } from "@tanstack/react-query";
import { render, type RenderOptions } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Toaster } from "@/components/ui/sonner";
import { mockRequest } from "@/lib/api/mock";
import { makeQueryClient } from "@/lib/query-client";

export const users = {
  admin: ["italo.guglielmini@gmail.com", "demoAdmin"],
  marina: ["marina@auroracalcados.com.br", "demo"],
  bianca: ["bianca@auroracalcados.com.br", "demo"],
  carlos: ["carlos@auroracalcados.com.br", "demo"],
  diego: ["diego@auroracalcados.com.br", "vemo-4827-tasu"],
} as const;

export type TestUser = keyof typeof users;

/** Entra na API simulada como um dos usuários de demonstração. */
export async function loginAs(user: TestUser) {
  const [email, password] = users[user];
  await mockRequest({ method: "POST", path: "/auth/login", body: { email, password } });
}

/**
 * Renderiza uma tela com o QueryClient do app (sem novas tentativas) e o Toaster,
 * já com a sessão do usuário escolhido na API simulada.
 */
export async function renderApp(ui: React.ReactElement, { as, ...options }: { as?: TestUser } & RenderOptions = {}) {
  if (as) await loginAs(as);
  const queryClient = makeQueryClient();
  queryClient.setDefaultOptions({
    ...queryClient.getDefaultOptions(),
    queries: { ...queryClient.getDefaultOptions().queries, retry: false, refetchInterval: false, staleTime: Infinity },
  });
  // Sem a pausa entre teclas: o comportamento é o mesmo e os testes de tela ficam bem mais rápidos.
  const user = userEvent.setup({ delay: null });
  const result = render(
    <QueryClientProvider client={queryClient}>
      {ui}
      <Toaster />
    </QueryClientProvider>,
    options,
  );
  return { ...result, user, queryClient };
}
