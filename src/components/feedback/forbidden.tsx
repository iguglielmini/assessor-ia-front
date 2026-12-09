import { ShieldX } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";

import { EmptyState } from "./empty-state";

export function Forbidden() {
  return (
    <EmptyState
      icon={ShieldX}
      title="Você não tem acesso a esta área"
      description="Seu perfil não inclui esta tela. Se precisar dela, peça a um administrador da empresa."
      action={
        <Button asChild variant="outline">
          <Link href={routes.overview}>Voltar ao Painel</Link>
        </Button>
      }
    />
  );
}
