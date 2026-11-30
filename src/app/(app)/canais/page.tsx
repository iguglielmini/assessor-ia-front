import type { Metadata } from "next";

import { RequirePermission } from "@/components/feedback/require-permission";
import { PageHeader } from "@/components/layout/page-header";
import { ChannelsView } from "@/features/channels/components/channels-view";

export const metadata: Metadata = { title: "Canais" };

export default function ChannelsPage() {
  return (
    <RequirePermission permission="channels:manage">
      <PageHeader
        title="Canais"
        description="Por onde seus clientes falam com o atendimento. Conecte, teste e acompanhe. Tokens e senhas ficam protegidos e aparecem só com o final visível."
      />
      <ChannelsView />
    </RequirePermission>
  );
}
