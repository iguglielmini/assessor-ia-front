import type { Metadata } from "next";

import { RequirePermission } from "@/components/feedback/require-permission";
import { PageHeader } from "@/components/layout/page-header";
import { TeamView } from "@/features/team/components/team-view";

export const metadata: Metadata = { title: "Equipe" };

export default function TeamPage() {
  return (
    <RequirePermission permission="team:manage">
      <PageHeader
        title="Equipe"
        description="Cadastre as pessoas da empresa e escolha o que cada uma pode fazer no painel."
      />
      <TeamView />
    </RequirePermission>
  );
}
