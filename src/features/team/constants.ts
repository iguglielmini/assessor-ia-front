import type { BadgeVariant } from "@/components/ui/badge";
import type { Role } from "@/lib/permissions";

import type { MemberStatus } from "./types";

export const statusLabels: Record<MemberStatus, string> = {
  invited: "Aguardando primeiro acesso",
  active: "Ativo",
  disabled: "Desativado",
};

export const statusBadge: Record<MemberStatus, BadgeVariant> = {
  invited: "info",
  active: "success",
  disabled: "neutral",
};

/** O que cada perfil faz, em linguagem do dia a dia. Usado na escolha do perfil e no guia. */
export const roleDescriptions: Record<Role, { summary: string; can: string[] }> = {
  admin: {
    summary: "Configura tudo e cuida da equipe.",
    can: ["Tudo que o gerente faz", "Agentes, canais e equipe", "Colocar mudanças dos agentes no ar"],
  },
  manager: {
    summary: "Acompanha o atendimento e mantém o conhecimento.",
    can: [
      "Painel com os números",
      "Todas as conversas e distribuir para a equipe",
      "Conhecimento (documentos e textos)",
    ],
  },
  agent: {
    summary: "Atende os clientes que passam para a equipe.",
    can: ["Fila e conversas que assumiu", "Responder clientes pelo painel", "Testar os agentes"],
  },
};
