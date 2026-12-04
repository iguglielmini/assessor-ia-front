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
};

/** Menu do MVP. O Catálogo volta depois, quando o fluxo principal estiver de pé. */
export const companyNav: NavItem[] = [
  { href: routes.overview, label: "Painel", icon: LayoutDashboard, permission: "reports:view" },
  { href: routes.conversations, label: "Conversas", icon: MessageSquare, permission: "conversations:handle" },
  { href: routes.knowledge, label: "Conhecimento", icon: BookOpen, permission: "knowledge:view" },
  { href: routes.agents, label: "Agentes", icon: Bot, permission: "agents:manage" },
  { href: routes.channels, label: "Canais", icon: Plug, permission: "channels:manage" },
  { href: routes.team, label: "Equipe", icon: Users, permission: "team:manage" },
  { href: routes.ai, label: "Inteligência artificial", icon: Sparkles, permission: "usage:view" },
  { href: routes.settings, label: "Configurações", icon: Settings, permission: "company:manage" },
];
