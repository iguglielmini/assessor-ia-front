import type { Metadata } from "next";

import { RequirePermission } from "@/components/feedback/require-permission";
import { PageHeader } from "@/components/layout/page-header";
import { AiView } from "@/features/ai/components/ai-view";

export const metadata: Metadata = { title: "Chaves e custos de IA" };

export default function AiPage() {
  return (
    <RequirePermission permission="usage:view">
      <PageHeader
        title="Chaves e custos de IA"
        description="Quanto a IA está custando, quais provedores e modelos o atendimento usa e o orçamento do mês."
      />
      <AiView />
    </RequirePermission>
  );
}
