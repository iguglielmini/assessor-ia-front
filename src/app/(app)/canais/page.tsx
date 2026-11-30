import type { Metadata } from "next";

import { RequirePermission } from "@/components/feedback/require-permission";
import { ScreenPlaceholder } from "@/components/feedback/screen-placeholder";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "Canais" };

export default function ChannelsPage() {
  return (
    <RequirePermission permission="channels:manage">
      <PageHeader title="Canais" description="Conecte, teste e acompanhe. Credenciais aparecem só mascaradas." />
      <ScreenPlaceholder
        module="src/features/channels"
        features={[
          "Telegram: token do bot, validar, registrar webhook, enviar teste",
          "WhatsApp (Twilio Sandbox): passos guiados e verificação",
          "Chat interno sempre ativo",
          "Eventos recentes: deduplicados, assinatura inválida, envio incerto",
        ]}
        endpoints={[
          "GET /channels",
          "POST /channels/telegram",
          "POST /channels/{id}/test",
          "GET /channels/events?limit=20",
        ]}
      />
    </RequirePermission>
  );
}
