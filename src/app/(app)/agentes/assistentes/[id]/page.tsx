import type { Metadata } from "next";
import { Suspense } from "react";

import { RequirePermission } from "@/components/feedback/require-permission";
import { Skeleton } from "@/components/ui/skeleton";
import { AgentScreen } from "@/features/agents/components/edit-screens";

export const metadata: Metadata = { title: "Assistente" };

/** O id vem da rota pelo useParams, dentro do Suspense (Cache Components está ligado). */
export default function Page() {
  return (
    <RequirePermission permission="agents:manage">
      <Suspense fallback={<Skeleton className="h-96 max-w-6xl rounded-xl" />}>
        <AgentScreen />
      </Suspense>
    </RequirePermission>
  );
}
