"use client";

import { PageHeader } from "@/components/layout/page-header";
import { cn } from "@/lib/utils";

import { useConversationsUi } from "../store";
import { AlertsMenu } from "./alerts-menu";
import { ConversationList } from "./conversation-list";
import { ConversationPanel } from "./conversation-panel";

/** Cabeçalho da tela. No celular, some enquanto uma conversa está aberta: a conversa ganha a tela toda. */
export function ConversationsHeader() {
  const detailOpen = useConversationsUi((s) => s.detailOpen);
  return (
    <PageHeader
      title="Conversas"
      description="Acompanhe o assessor, pegue conversas da fila e transfira quando precisar."
      actions={<AlertsMenu />}
      compact
      className={cn(detailOpen && "max-lg:hidden")}
    />
  );
}

export function ConversationsView() {
  const detailOpen = useConversationsUi((s) => s.detailOpen);

  return (
    // No desktop, lista e conversa lado a lado, com altura fixa: cada uma rola no seu espaço.
    // No celular, uma de cada vez em tela cheia (mestre/detalhe), como num app de mensagens.
    <div className="grid gap-4 lg:h-[calc(100dvh-10rem)] lg:min-h-[480px] lg:grid-cols-[340px_minmax(0,1fr)]">
      <ConversationList className={cn(detailOpen && "max-lg:hidden")} />
      <ConversationPanel className={cn(!detailOpen && "max-lg:hidden")} />
    </div>
  );
}
