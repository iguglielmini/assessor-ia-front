import type { Metadata } from "next";

import { RequirePermission } from "@/components/feedback/require-permission";
import { ScreenPlaceholder } from "@/components/feedback/screen-placeholder";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "Equipe" };

export default function TeamPage() {
  return (
    <RequirePermission permission="team:manage">
      <PageHeader title="Equipe" description="Cadastre as pessoas da empresa e defina o perfil de cada uma." />
      <ScreenPlaceholder
        module="src/features/team"
        features={[
          "Lista com nome, e-mail, perfil e situação (ativo ou desativado)",
          "Cadastrar pessoa: nome, e-mail, perfil (administrador, gerente ou funcionário) e senha provisória",
          "No primeiro acesso, a pessoa troca a senha provisória (must_change_password no backend)",
          "Trocar perfil, redefinir senha e desativar acesso",
          "Impedir desativar ou rebaixar o último administrador",
        ]}
        endpoints={[
          "GET /team/members",
          "POST /team/members",
          "PATCH /team/members/{id}",
          "POST /team/members/{id}/reset-password",
        ]}
      />
    </RequirePermission>
  );
}
