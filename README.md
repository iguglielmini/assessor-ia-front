# AssessorIA · Frontend

Painel da AssessorIA em Next.js 16 (App Router), shadcn/ui, Zustand e TanStack Query.

## Rodando

```bash
cp .env.example .env.local   # NEXT_PUBLIC_API_MOCK=true usa a API simulada
npm install
npm run dev                  # http://localhost:3000
```

Com a API simulada:

| E-mail | Senha | Perfil |
|---|---|---|
| italo.guglielmini@gmail.com | `demoAdmin` | Administrador, dono da plataforma (acesso total, inclusive IA e canais) |
| marina@auroracalcados.com.br | `demo` | Gerente, dona da Aurora |
| bianca@auroracalcados.com.br | `demo` | Gerente (Painel, Conversas, Conhecimento, Agentes e Equipe, sem administradores) |
| carlos@auroracalcados.com.br | `demo` | Funcionário (Painel, fila e conversas que assumiu, Conhecimento só para consulta) |
| diego@auroracalcados.com.br | `vemo-4827-tasu` | Funcionário no primeiro acesso (senha provisória) |

Para usar o FastAPI: `NEXT_PUBLIC_API_MOCK=false` e `API_URL=http://localhost:8000`.

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `npm start` | Build e servidor de produção |
| `npm run lint` | ESLint |
| `npm run typecheck` | Gera os tipos de rota e roda o TypeScript |
| `npm test` | Testes unitários com Jest e relatório de cobertura |

Os testes unitários ficam em `tests/`, organizados por domínio e camada. `npm test` executa
a suíte uma vez e mostra os percentuais de cobertura no terminal. O relatório HTML detalhado
fica em `coverage/index.html`; `npm run test:watch` mantém o Jest em modo de observação. A
pasta `coverage/` é gerada localmente e não é incluída no Git.

A arquitetura, as regras de estado e o passo a passo para criar uma tela nova estão em [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
