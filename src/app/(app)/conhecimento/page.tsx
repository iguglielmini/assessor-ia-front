import type { Metadata } from "next";

import { RequirePermission } from "@/components/feedback/require-permission";
import { PageHeader } from "@/components/layout/page-header";
import { KnowledgeActions, KnowledgeView } from "@/features/knowledge/components/knowledge-view";

export const metadata: Metadata = { title: "Conhecimento" };

export default function KnowledgePage() {
  return (
    <RequirePermission permission="knowledge:manage">
      <PageHeader
        title="Conhecimento"
        description="Explicações e regras que os agentes consultam para responder. Só o que estiver pronto e dentro da validade é usado."
        actions={<KnowledgeActions />}
      />
      <KnowledgeView />
    </RequirePermission>
  );
}
