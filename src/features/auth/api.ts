import { api } from "@/lib/api/client";

import { sessionUserSchema, type LoginInput } from "./types";

export const authApi = {
  /** O FastAPI grava o cookie httpOnly e devolve o usuário. */
  login: (input: LoginInput) => api.post("/auth/login", input, { schema: sessionUserSchema }),
  logout: () => api.post<void>("/auth/logout"),
  me: () => api.get("/auth/me", { schema: sessionUserSchema }),
  /** Primeiro acesso: troca a senha provisória. A sessão continua e volta sem mustChangePassword. */
  setPassword: (password: string) => api.post("/auth/password", { password }, { schema: sessionUserSchema }),
};
