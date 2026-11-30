# AssessorIA — Frontend

Aplicação web para operação e configuração do atendimento com agentes de IA. O painel é
multiempresa: cada usuário pertence a uma empresa, identificada pelo backend a partir da
sessão. Este repositório contém somente o frontend; a API de produção é fornecida pelo
serviço FastAPI.

## Funcionalidades

| Rota | Módulo | Situação |
|---|---|---|
| `/login` | Autenticação e sessão | Implementado |
| `/painel` | Indicadores, desempenho dos agentes e estado atual da fila | Implementado |
| `/conversas` | Fila, atendimento humano, transbordo e retorno ao bot | Implementado |
| `/conhecimento` | Bases, documentos, upload, validade e reprocessamento | Implementado |
| `/agentes` | Roteador, especialistas, publicação de configuração e simulador | Implementado |
| `/canais` | Configuração de Telegram e WhatsApp Sandbox, testes e eventos | Implementado |
| `/equipe` | Cadastro, gestão de perfis e acesso | Em implementação: a tela exibe escopo e contratos previstos |

O painel distingue três perfis — administrador, gerente e funcionário — e adapta a navegação
e as ações às permissões de cada um. A matriz de permissões e o escopo funcional do MVP estão
detalhados em [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Tecnologias

- **Next.js 16** com App Router, React 19 e TypeScript.
- **Tailwind CSS 4** e componentes acessíveis baseados em Radix UI, no padrão shadcn/ui.
- **TanStack Query 5** para dados remotos, cache, mutations, polling e estados de carregamento.
- **Zustand 5** para estado compartilhado de interface; estado local simples permanece em React.
- **React Hook Form** e **Zod** para formulários e validação dos contratos da API.
- **Vitest** e **Testing Library** para testes automatizados.

## Arquitetura técnica

```text
Navegador
   │ páginas e componentes React
   ├── TanStack Query ── features/<domínio>/hooks.ts
   │                         └── features/<domínio>/api.ts
   │                                  └── lib/api/client.ts
   │                                          └── /api/*
   │                                               └── rewrite do Next → FastAPI
   └── Zustand ── estado de interface compartilhado
```

O navegador chama a API pelo mesmo domínio do frontend. Em modo real, o Next encaminha
`/api/*` para o FastAPI por meio de rewrite; isso mantém o cookie de sessão first-party e
evita uma chamada cross-origin do browser. O endereço da API é configurado no servidor pelo
`API_URL`.

O cliente HTTP centralizado em `src/lib/api/client.ts` envia credenciais, serializa JSON ou
`FormData`, converte erros em `ApiError` e valida respostas com schemas Zod quando fornecidos.
Cada domínio mantém seus tipos, chamadas, hooks e componentes juntos em `src/features`.
Dados vindos do servidor pertencem ao TanStack Query; não devem ser duplicados em stores
Zustand. A tela de conversas é a principal referência de integração entre esses módulos.

### Sessão e autorização

1. O login chama `POST /auth/login`; o FastAPI grava o cookie `httpOnly`
   `assessoria_session`.
2. `src/proxy.ts` faz apenas uma checagem otimista da presença do cookie e protege as rotas
   privadas. A sessão é validada pelo backend em `GET /auth/me` e nas chamadas da API.
3. Uma resposta `401` redireciona para o login. O logout limpa a sessão e o cache de dados
   do cliente.
4. As permissões no frontend controlam a apresentação de menus e ações. Elas **não** são uma
   fronteira de segurança: o FastAPI precisa validar permissões em cada endpoint.
5. O frontend não envia o identificador da empresa; o backend determina a empresa pela sessão.

### Estado e atualização dos dados

- **TanStack Query:** sessão, conversas, relatórios, agentes, bases e documentos.
- **Zustand:** seleções e estado de tela que precisa ser compartilhado entre componentes.
- **React state:** estado local e efêmero de um componente.
- **Polling:** conversas e indicadores são atualizados periodicamente; não há dependência de
  WebSocket ou SSE no MVP.

## Organização do código

```text
src/
├── app/                  rotas, layouts e composição das páginas
│   ├── (auth)/           telas públicas de autenticação
│   └── (app)/            páginas autenticadas do painel
├── components/
│   ├── feedback/         estados vazios, bloqueio e placeholders
│   ├── layout/           shell, navegação e cabeçalhos
│   └── ui/               componentes de interface reutilizáveis
├── config/               rotas e configuração de ambiente
├── features/             módulos organizados por domínio
├── lib/
│   ├── api/              cliente HTTP, erros e API simulada
│   ├── permissions.ts    papéis e permissões da interface
│   └── query-client.ts   políticas globais de cache e erros
├── stores/               estado global de interface
└── proxy.ts              proteção otimista das rotas
```

As páginas em `src/app` devem ser finas: compõem o cabeçalho, o controle de permissão e a
view da feature. Regras de negócio, integração e tipos específicos ficam em
`src/features/<domínio>`. Para detalhes dos contratos, telas, fluxos e decisões do Next.js
usadas aqui, consulte [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Executar localmente

Requer Node.js e npm. O backend FastAPI não está incluído neste repositório.

1. Instale as dependências usando o lockfile:

   ```bash
   npm ci
   ```

2. Crie o arquivo local de ambiente e mantenha o modo simulado habilitado para desenvolver
   sem o backend:

   ```powershell
   Copy-Item .env.example .env.local
   ```

   Em `.env.local`, `NEXT_PUBLIC_API_MOCK=true` seleciona a API simulada. Inicie o frontend:

   ```bash
   npm run dev
   ```

3. Acesse [http://localhost:3000](http://localhost:3000) e entre com uma conta de demonstração:

   | E-mail | Perfil | Senha |
   |---|---|---|
   | `marina@auroracalcados.com.br` | Administrador | `demo` |
   | `bianca@auroracalcados.com.br` | Gerente | `demo` |
   | `carlos@auroracalcados.com.br` | Funcionário | `demo` |

Essas contas e dados existem apenas na API simulada para desenvolvimento local; não são
credenciais de produção.

### Usar o FastAPI

Com o backend acessível, configure `.env.local`:

```dotenv
NEXT_PUBLIC_API_MOCK=false
API_URL=http://localhost:8000
```

`API_URL` é lida pelo servidor Next e usada no rewrite de `/api/*`. Ajuste-a para o endereço
acessível a partir do processo Next; reinicie o servidor depois de alterar variáveis de
ambiente. A autenticação, os dados e a autorização passam então a depender do FastAPI.

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Gera a build de produção |
| `npm start` | Serve a build de produção |
| `npm run lint` | Executa o ESLint |
| `npm run typecheck` | Gera tipos de rotas Next e executa o TypeScript sem emissão |
| `npm test` | Executa os testes uma vez com Vitest |
| `npm run test:watch` | Executa Vitest em modo de observação |

## Convenções para mudanças

- Combine alterações em contratos Zod do frontend com os schemas correspondentes do backend.
- Use `api` de `src/lib/api/client.ts` nas features e valide as respostas com os schemas do
  domínio.
- Mantenha dados remotos no TanStack Query e invalide as queries relacionadas após mutations.
- A API simulada em `src/lib/api/mock` deve acompanhar os contratos e regras relevantes do
  backend para permitir desenvolvimento sem serviço externo.
- Cubra estados de carregamento, vazio, erro e falta de permissão nas telas.

Antes de adicionar fluxos ou alterar contratos, consulte o guia técnico em
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
