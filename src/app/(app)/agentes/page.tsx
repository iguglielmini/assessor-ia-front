import type { Metadata } from "next";

import { RequirePermission } from "@/components/feedback/require-permission";
import { PageHeader } from "@/components/layout/page-header";
import { AgentsView } from "@/features/agents/components/agents-view";

export const metadata: Metadata = { title: "Assessor" };

export default function AgentsPage() {
  return (
    <RequirePermission permission="agents:manage">
      <PageHeader
        title="Assessor"
        description="Como o assessor atende: as regras que ele segue, a recepção que entende o assunto e um assistente para cada tipo de assunto."
      />
      <AgentsView />
    </RequirePermission>
  );
}
