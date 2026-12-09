import {
  BookOpen,
  Bot,
  LayoutDashboard,
  MessageSquare,
  Plug,
  Settings,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";

import type { Permission } from "@/lib/permissions";

import { routes } from "./routes";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Sem permissão, o item nem aparece. A página também se protege (RequirePermission). */
  permission?: Permission;
  /** Número ao lado do item (ex.: conversas que precisam da pessoa) e o que ele quer dizer, para leitor de tela. */
  badge?: { count: number; label: string };
  /** Atendimento: o trabalho do dia. Configuração: como o assessor e a empresa funcionam. */
  group: NavGroup;
};

export type NavGroup = "work" | "setup";

export const navGroupLabels: Record<NavGroup, string> = {
  work: "Atendimento",
  setup: "Configuração",
};

/**
 * Menu do MVP, em dois grupos. "Assessor" é a tela de Agentes (regras, recepção e assistentes):
 * o nome é o mesmo que a equipe usa para a IA no resto do painel.
 */
export const companyNav: NavItem[] = [
  {
    href: routes.conversations,
    label: "Conversas",
    icon: MessageSquare,
    permission: "conversations:handle",
    group: "work",
  },
  { href: routes.overview, label: "Painel", icon: LayoutDashboard, permission: "reports:view", group: "work" },
  { href: routes.agents, label: "Assessor", icon: Bot, permission: "agents:manage", group: "setup" },
  { href: routes.knowledge, label: "Conhecimento", icon: BookOpen, permission: "knowledge:view", group: "setup" },
  { href: routes.channels, label: "Canais", icon: Plug, permission: "channels:manage", group: "setup" },
  { href: routes.team, label: "Equipe", icon: Users, permission: "team:manage", group: "setup" },
  { href: routes.ai, label: "Chaves e custos de IA", icon: Sparkles, permission: "usage:view", group: "setup" },
  { href: routes.settings, label: "Configurações", icon: Settings, permission: "company:manage", group: "setup" },
];
