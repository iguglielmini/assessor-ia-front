import type { Metadata } from "next";

import { RequirePermission } from "@/components/feedback/require-permission";
import { PageHeader } from "@/components/layout/page-header";
import { AgentsView } from "@/features/agents/components/agents-view";

export const metadata: Metadata = { title: "Agentes" };

export default function AgentsPage() {
  return (
    <RequirePermission permission="agents:manage">
      <PageHeader
        title="Agentes"
        description="A recepção entende o assunto de cada mensagem e chama o assistente certo. Crie um assistente para cada tipo de assunto."
      />
      <AgentsView />
    </RequirePermission>
  );
}
