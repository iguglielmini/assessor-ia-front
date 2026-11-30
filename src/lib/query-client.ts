import { MutationCache, QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ApiError, errorMessage } from "@/lib/api/errors";

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: {
      /** O erro aparece no próprio formulário, então o aviso global não é mostrado. */
      inlineError?: boolean;
    };
  }
}

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: true,
        // Não insiste em erros do cliente (400 a 499). Erro de rede ou 5xx tenta mais 2 vezes.
        retry: (failureCount, error) => {
          if (error instanceof ApiError && error.status < 500) return false;
          return failureCount < 2;
        },
      },
    },
    // Toda mutation que falhar mostra um aviso, a menos que trate o erro por conta própria.
    // Um onError passado no mutate() não aparece aqui: para erro mostrado na tela, use meta.inlineError.
    mutationCache: new MutationCache({
      onError: (error, _vars, _ctx, mutation) => {
        if (mutation.options.onError || mutation.meta?.inlineError) return;
        toast.error(errorMessage(error));
      },
    }),
  });
}
