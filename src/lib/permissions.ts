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
  | "channels:manage"
  | "agents:manage"
  | "agents:test"
  | "knowledge:manage"
  | "reports:view"
  | "conversations:view_all"
  | "conversations:assign"
  | "conversations:handle";

const matrix: Record<Role, readonly Permission[]> = {
  // Administrador da empresa: acesso total ao painel dela.
  admin: [
    "team:manage",
    "channels:manage",
    "agents:manage",
    "agents:test",
    "knowledge:manage",
    "reports:view",
    "conversations:view_all",
    "conversations:assign",
    "conversations:handle",
  ],
  // Gerente: supervisiona o atendimento e mantém o conteúdo, sem mexer na configuração.
  manager: ["agents:test", "knowledge:manage", "reports:view", "conversations:view_all", "conversations:assign", "conversations:handle"],
  // Funcionário: atende a fila e as conversas que assumiu.
  agent: ["agents:test", "conversations:handle"],
};

export function can(role: Role | null | undefined, permission: Permission) {
  if (!role) return false;
  return matrix[role].includes(permission);
}
