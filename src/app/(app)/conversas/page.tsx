import type { Metadata } from "next";

import { RequirePermission } from "@/components/feedback/require-permission";
import { ConversationsHeader, ConversationsView } from "@/features/conversations/components/conversations-view";

export const metadata: Metadata = { title: "Conversas" };

export default function ConversationsPage() {
  return (
    <RequirePermission permission="conversations:handle">
      <ConversationsHeader />
      <ConversationsView />
    </RequirePermission>
  );
}
