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
| admin@assessoria.example | `demoAdmin` | Administrador, dono da plataforma (acesso total, inclusive IA e canais) |
| marina@auroracalcados.com.br | `demo` | Gerente, dona da Aurora |
| bianca@auroracalcados.com.br | `demo` | Gerente (Painel, Conversas, Conhecimento, Agentes e Equipe, sem administradores) |
| carlos@auroracalcados.com.br | `demo` | Funcionário (Painel, fila e conversas que assumiu, Conhecimento só para consulta) |
| diego@auroracalcados.com.br | `vemo-4827-tasu` | Funcionário no primeiro acesso (senha provisória) |

Para usar o FastAPI: `NEXT_PUBLIC_API_MOCK=false` e `API_URL=http://localhost:8000`.

### Modo simulado no build de produção

`npm run build` e `npm start` falham com `NEXT_PUBLIC_API_MOCK=true`. O modo simulado pula a checagem de
sessão e mostra a empresa fictícia, então uma variável esquecida no deploy publicaria a demonstração no
lugar do sistema real. Para o build local, use `NEXT_PUBLIC_API_MOCK=false` com `API_URL` apontando para o
FastAPI.

`ALLOW_MOCK_IN_PRODUCTION=true` libera o build com o modo simulado. Use só para publicar a demonstração
de propósito; nunca no deploy do sistema real. Em `npm run dev` a variável não faz diferença.

```bash
NEXT_PUBLIC_API_MOCK=true ALLOW_MOCK_IN_PRODUCTION=true npm run build   # demonstração pública
```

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
| `npm run audit:deps` | Vulnerabilidades conhecidas nas dependências do `package-lock.json` (a mesma regra do CI) |

Node 22 (`.nvmrc`; com nvm, `nvm use`).

## CI e segurança da pipeline

O CI (`.github/workflows/ci.yml`) roda em todo PR, em todo push na `main` e toda segunda às 9h23 UTC
(6h23 em Fortaleza), do erro mais barato para o mais caro:

```text
qualidade (lint e tipos) ─┬─> testes (Jest, cobertura mínima de 90%)
                          └─> build (next build → next start → /login responde)
dependencias (npm audit e assinaturas), em paralelo
```

| Camada | O que faz |
|---|---|
| **Dependabot** (`.github/dependabot.yml`) | toda semana, PRs para pacotes do npm e para as actions; espera 7 dias depois de uma versão sair |
| **npm audit signatures** (job `dependencias`) | confere a assinatura do registro de tudo o que foi instalado |
| **npm audit** (job `dependencias`, `npm run audit:deps`) | falha com vulnerabilidade moderate ou maior em dependência de produção, e high ou critical em dependência de desenvolvimento; o resto vira aviso no resumo do job |
| **`npm ci --ignore-scripts`** (todos os jobs) | nenhum pacote roda script de instalação no CI |

Regras para quem mexe no CI:

- Toda action entra fixada pelo **SHA completo do commit**, com a versão em comentário
  (`uses: dono/action@<sha> # vX.Y.Z`). Tag pode ser reapontada; SHA, não.
- Permissão mínima: o workflow só lê o código (`contents: read`). Job que precisar de mais pede no próprio job.
- Vulnerabilidade se corrige atualizando. Exceção só no `.npm-audit-ignore`, **com motivo e data de revisão**
  (`<GHSA-ID> <AAAA-MM-DD> <motivo>`). A exceção vence na data e o job volta a falhar.

Quando o job `dependencias` falha: rode `npm run audit:deps` local, atualize o pacote (`npm audit fix`, ou
`npm update <pacote>`) e rode os testes. Se a correção não existir ou quebrar algo, registre a exceção.

A arquitetura, as regras de estado e o passo a passo para criar uma tela nova estão em [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
