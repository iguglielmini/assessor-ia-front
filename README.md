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
| `npm test` | Testes com Jest, já com cobertura |
| `npm run test:watch` | Testes em modo observação |
| `npm run test:coverage` | Testes com cobertura (falha abaixo de 90%; relatório em `coverage/index.html`) |

A arquitetura, as regras de estado e o passo a passo para criar uma tela nova estão em [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
