import type { Metadata } from "next";

import { RequirePermission } from "@/components/feedback/require-permission";
import { PageHeader } from "@/components/layout/page-header";
import { OverviewView } from "@/features/reports/components/overview-view";

export const metadata: Metadata = { title: "Painel" };

export default function OverviewPage() {
  return (
    <RequirePermission permission="reports:view">
      <PageHeader
        title="Painel"
        description="Como o atendimento está indo: o que o assessor resolve, o que vai para a equipe e por quê."
      />
      <OverviewView />
    </RequirePermission>
  );
}
