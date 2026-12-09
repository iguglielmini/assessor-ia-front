"use client";

import { useQuery } from "@tanstack/react-query";
import { CircleAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { agentPath, routes } from "@/config/routes";
import { agentsApi } from "@/features/agents/api";
import { agentKeys } from "@/features/agents/hooks";
import { useSession } from "@/features/auth/hooks";
import { channelLabels } from "@/features/conversations/constants";
import { knowledgeApi } from "@/features/knowledge/api";
import { knowledgeKeys } from "@/features/knowledge/hooks";
import { can } from "@/lib/permissions";

import type { Overview } from "../types";

/** `impact`: menor = mais perto do cliente. Mensagem que não chega pesa mais que mudança ainda não publicada. */
type Item = { key: string; text: string; href: string; action: string; impact: number };

const VISIBLE = 3;

/**
 * "Precisa de atenção": o que está quebrado ou parado em outras telas e afeta o atendimento agora.
 * Junta documentos com erro ou vencidos, canais com falha de entrega, assistentes ativos sem base e
 * mudanças que ninguém colocou no ar. Cada linha leva à tela que resolve. Sem pendências, não aparece.
 */
export function AttentionStrip({ channels }: { channels: Overview["channels"] }) {
  const [expanded, setExpanded] = useState(false);
  const { data: me } = useSession();
  const seesKnowledge = can(me?.role, "knowledge:manage");
  const seesAgents = can(me?.role, "agents:manage");
  const seesChannels = can(me?.role, "channels:manage");

  // Os mesmos caches das telas de Conhecimento e Assessor: abrir uma delas depois não busca de novo.
  const documents = useQuery({
    queryKey: knowledgeKeys.documents("all"),
    queryFn: () => knowledgeApi.documents("all"),
    enabled: seesKnowledge,
  });
  const agents = useQuery({ queryKey: agentKeys.config(), queryFn: agentsApi.config, enabled: seesAgents });

  const items: Item[] = [];

  for (const d of documents.data ?? []) {
    if (d.status === "error")
      items.push({
        key: `doc-${d.id}`,
        impact: 1,
        // Igual ao detalhe do documento: a versão que falhou não entra, mas a anterior continua valendo.
        text:
          d.version > 1
            ? `A versão ${d.version} de “${d.title}” deu erro; a versão ${d.version - 1} continua nas respostas`
            : `“${d.title}” deu erro e ainda não está nas respostas`,
        href: routes.knowledge,
        action: "Ver documento",
      });
    else if (d.status === "expired")
      items.push({
        key: `doc-${d.id}`,
        impact: 3,
        text: `“${d.title}” venceu e saiu das respostas`,
        href: routes.knowledge,
        action: "Renovar validade",
      });
  }

  for (const c of channels) {
    if (c.errors > 0)
      items.push({
        key: `ch-${c.channel}`,
        impact: 0,
        text: `${channelLabels[c.channel]}: ${c.errors} ${c.errors === 1 ? "mensagem não entregue" : "mensagens não entregues"} no período`,
        href: seesChannels ? routes.channels : routes.overview,
        action: seesChannels ? "Ver canal" : "Avise quem administra os canais",
      });
  }

  const config = agents.data;
  for (const s of config?.specialists ?? []) {
    if (s.active && s.baseIds.length === 0)
      items.push({
        key: `ag-${s.id}`,
        impact: 2,
        text: `O assistente “${s.name}” está ativo sem nenhuma base para consultar`,
        href: agentPath(s.id),
        action: "Escolher bases",
      });
  }
  const drafts = (config ? [config.router, ...config.specialists] : []).filter((x) => x.state !== "published").length;
  if (drafts > 0)
    items.push({
      key: "drafts",
      impact: 4,
      text: `${drafts} ${drafts === 1 ? "mudança no assessor ainda não está" : "mudanças no assessor ainda não estão"} no ar`,
      href: routes.agents,
      action: "Revisar e colocar no ar",
    });

  if (items.length === 0) return null;
  items.sort((x, y) => x.impact - y.impact);
  const shown = expanded ? items : items.slice(0, VISIBLE);

  return (
    <section
      aria-labelledby="atencao"
      className="animate-reveal rounded-lg border border-warning/40 bg-warning-soft px-5 py-4"
    >
      <h2 id="atencao" className="mb-2 flex items-center gap-2 text-sm font-semibold text-warning">
        <CircleAlert aria-hidden="true" className="size-4" />
        Precisa de atenção
      </h2>
      <ul className="flex flex-col divide-y divide-warning/20">
        {shown.map((item) => (
          <li key={item.key} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2 text-sm">
            {item.href === routes.overview ? (
              // Sem ação possível aqui: a orientação vira uma linha de apoio, não algo com cara de link.
              <span className="flex flex-col gap-0.5">
                <span className="text-foreground">{item.text}</span>
                <span className="text-xs text-muted-foreground">{item.action}.</span>
              </span>
            ) : (
              <span className="text-foreground">{item.text}</span>
            )}
            {item.href === routes.overview ? null : (
              <Link href={item.href} className="font-semibold text-warning underline-offset-4 hover:underline">
                {item.action}
              </Link>
            )}
          </li>
        ))}
      </ul>
      {items.length > VISIBLE && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
          className="mt-1 min-h-11 cursor-pointer text-sm font-semibold text-warning underline-offset-4 hover:underline sm:min-h-9"
        >
          {expanded ? "Mostrar menos" : `Ver mais ${items.length - VISIBLE}`}
        </button>
      )}
    </section>
  );
}
