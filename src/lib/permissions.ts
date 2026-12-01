/**
 * Perfis e permissões dentro da empresa.
 *
 * Isto é espelho do backend e serve só para a interface (esconder menus e botões).
 * Quem garante o acesso é o FastAPI, que checa a mesma permissão em cada rota.
 * Mantenha os nomes iguais aos do backend.
 */
export const ROLES = ["admin", "manager", "agent"] as const;
export type Role = (typeof ROLES)[number];

export const roleLabels: Record<Role, string> = {
  admin: "Administrador",
  manager: "Gerente",
  agent: "Funcionário",
};

export type Permission =
  | "team:manage"
  /** Cadastrar, promover ou alterar administradores. */
  | "team:manage_admins"
  | "channels:manage"
  /** Custo e consumo de IA por provedor e modelo (tela futura). */
  | "usage:view"
  /** Nome da empresa e do assessor (tela Configurações). */
  | "company:manage"
  | "agents:manage"
  | "agents:test"
  /** Consultar os documentos, sem mudar nada. */
  | "knowledge:view"
  | "knowledge:manage"
  | "reports:view"
  | "conversations:view_all"
  | "conversations:assign"
  | "conversations:handle";

const matrix: Record<Role, readonly Permission[]> = {
  // Administrador: acesso total, inclusive canais, custo de IA e outros administradores.
  admin: [
    "team:manage",
    "team:manage_admins",
    "channels:manage",
    "usage:view",
    "company:manage",
    "agents:manage",
    "agents:test",
    "knowledge:view",
    "knowledge:manage",
    "reports:view",
    "conversations:view_all",
    "conversations:assign",
    "conversations:handle",
  ],
  // Gerente: Painel, Conversas, Conhecimento, Agentes e Equipe (sem mexer em administradores).
  // Não vê Canais nem custo de IA.
  manager: [
    "team:manage",
    "agents:manage",
    "agents:test",
    "knowledge:view",
    "knowledge:manage",
    "reports:view",
    "conversations:view_all",
    "conversations:assign",
    "conversations:handle",
  ],
  // Funcionário: Painel, Conversas (fila e as que assumiu) e Conhecimento só para consulta.
  agent: ["agents:test", "knowledge:view", "reports:view", "conversations:handle"],
};

export function can(role: Role | null | undefined, permission: Permission) {
  if (!role) return false;
  return matrix[role].includes(permission);
}
