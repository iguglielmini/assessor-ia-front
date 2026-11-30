"use client";

import { ConversationList } from "./conversation-list";
import { ConversationPanel } from "./conversation-panel";

export function ConversationsView() {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
      <ConversationList />
      <ConversationPanel />
    </div>
  );
}
