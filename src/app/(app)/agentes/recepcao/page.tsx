import type { Metadata } from "next";

import { RequirePermission } from "@/components/feedback/require-permission";
import { ReceptionScreen } from "@/features/agents/components/edit-screens";

export const metadata: Metadata = { title: "Recepção" };

export default function Page() {
  return (
    <RequirePermission permission="agents:manage">
      <ReceptionScreen />
    </RequirePermission>
  );
}
