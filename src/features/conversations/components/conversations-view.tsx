"use client";

import { ConversationList } from "./conversation-list";
import { ConversationPanel } from "./conversation-panel";

export function ConversationsView() {
  return (
    // No desktop a tela tem altura fixa: a lista e as mensagens rolam cada uma no seu espaço.
    <div className="grid gap-4 lg:h-[calc(100dvh-10rem)] lg:min-h-[480px] lg:grid-cols-[320px_minmax(0,1fr)]">
      <ConversationList />
      <ConversationPanel />
    </div>
  );
}
