/** Todas as URLs do app num lugar só. Evita strings soltas espalhadas pelos componentes. */
export const routes = {
  login: "/login",

  overview: "/painel",
  conversations: "/conversas",
  knowledge: "/conhecimento",
  agents: "/agentes",
  channels: "/canais",
  team: "/equipe",
} as const;

/** Rotas que não exigem sessão. O proxy usa esta lista para não redirecionar. */
export const publicPaths = ["/login"] as const;
