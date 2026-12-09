"use client";

import { MessagesSquare } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { useAgentsUi } from "@/features/agents/store";
import { formatRelative } from "@/lib/format";

import type { Channels } from "../types";
import { ChannelCard, ChannelFacts } from "./channel-card";

/** Chat interno: sempre ativo, sem configuração. Serve para a equipe testar o atendimento. */
export function InternalCard({ channel }: { channel: Channels["internal"] }) {
  const openTest = useAgentsUi((s) => s.openTest);

  return (
    <ChannelCard
      id="internal"
      icon={<MessagesSquare />}
      iconClassName="bg-accent text-accent-foreground"
      title="Chat interno"
      subtitle="Para a equipe testar no painel"
      status={{ label: "Sempre ativo", variant: "success" }}
    >
      <p className="text-sm leading-relaxed">
        Não precisa configurar. Usa a mesma recepção e os mesmos assistentes dos outros canais, e as conversas aparecem
        em Conversas.
      </p>
      <ChannelFacts
        items={[
          {
            label: "Último teste",
            value: channel.lastEventAt ? formatRelative(channel.lastEventAt) : "Nenhum ainda",
          },
        ]}
      />
      <Button asChild variant="outline-primary" className="mt-auto">
        {/* Abre a tela de Agentes já com o painel de teste aberto. */}
        <Link href={routes.agents} onClick={openTest}>
          Abrir chat de teste
        </Link>
      </Button>
    </ChannelCard>
  );
}
