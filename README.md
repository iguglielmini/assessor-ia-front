# AssessorIA · Frontend

Painel da AssessorIA em Next.js 16 (App Router), shadcn/ui, Zustand e TanStack Query.

## Rodando

```bash
cp .env.example .env.local   # NEXT_PUBLIC_API_MOCK=true usa a API simulada
npm install
npm run dev                  # http://localhost:3000
```

Com a API simulada, a senha é `demo` para:

| E-mail | Perfil |
|---|---|
| marina@auroracalcados.com.br | Administradora da empresa (acesso total) |
| bianca@auroracalcados.com.br | Gerente |
| carlos@auroracalcados.com.br | Funcionário (vê a fila e as conversas que assumiu) |

Para usar o FastAPI: `NEXT_PUBLIC_API_MOCK=false` e `API_URL=http://localhost:8000`.

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `npm start` | Build e servidor de produção |
| `npm run lint` | ESLint |
| `npm run typecheck` | Gera os tipos de rota e roda o TypeScript |
| `npm test` | Testes com Vitest |

A arquitetura, as regras de estado e o passo a passo para criar uma tela nova estão em [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
