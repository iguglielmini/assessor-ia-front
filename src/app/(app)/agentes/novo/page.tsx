import type { Metadata } from "next";

import { RequirePermission } from "@/components/feedback/require-permission";
import { NewAgentScreen } from "@/features/agents/components/edit-screens";

export const metadata: Metadata = { title: "Novo assistente" };

export default function Page() {
  return (
    <RequirePermission permission="agents:manage">
      <NewAgentScreen />
    </RequirePermission>
  );
}
