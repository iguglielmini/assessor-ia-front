import { Suspense } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { ShellSkeleton } from "@/components/layout/shell-skeleton";

/**
 * O shell lê a URL (usePathname) para voltar à mesma página depois do login. Com Cache Components,
 * isso só existe na hora do pedido, então fica dentro do Suspense: o servidor manda o esqueleto
 * e o shell entra no navegador. Sem isso, rotas dinâmicas como /agentes/assistentes/[id] travam
 * a pré-renderização ("Blocking Route").
 */
export default function CompanyLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
