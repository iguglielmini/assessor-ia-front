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
    summary: "Acesso total, inclusive canais, IA e outros administradores.",
    can: [
      "Tudo que o gerente faz",
      "Canais e inteligência artificial (custo e modelos)",
      "Cadastrar e alterar administradores",
    ],
  },
  manager: {
    summary: "Toca o dia a dia: atendimento, conhecimento, assessor e equipe.",
    can: ["Painel e todas as conversas", "Conhecimento e assessor", "Equipe (gerentes e funcionários)"],
  },
  agent: {
    summary: "Atende os clientes que passam para a equipe.",
    can: ["Painel", "Fila e conversas que assumiu", "Consultar o conhecimento"],
  },
};
