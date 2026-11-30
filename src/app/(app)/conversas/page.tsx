import type { Metadata } from "next";

import { RequirePermission } from "@/components/feedback/require-permission";
import { PageHeader } from "@/components/layout/page-header";
import { ConversationsView } from "@/features/conversations/components/conversations-view";

export const metadata: Metadata = { title: "Conversas" };

export default function ConversationsPage() {
  return (
    <RequirePermission permission="conversations:handle">
      <PageHeader title="Conversas" description="Acompanhe o bot, pegue conversas da fila e transfira quando precisar." />
      <ConversationsView />
    </RequirePermission>
  );
}
