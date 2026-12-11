# Arquitetura do frontend

## Escopo do MVP

Cada empresa tem o seu painel. Não existe admin global da plataforma nem troca de empresa:
o usuário pertence a uma empresa só, e ela vem da sessão.

| Entra no MVP | Fica para depois |
|---|---|
| Login | Admin global da plataforma |
| Painel de observabilidade do atendimento | Troca entre empresas |
| Conversas com transbordo automático e manual | Convite por e-mail |
| Conhecimento (documentos e validade) | Catálogo com campos dinâmicos |
| Agentes e chat de teste | |
| Canais (Telegram e WhatsApp Sandbox) | |
| Equipe (o administrador cadastra as pessoas) | |

A primeira empresa e o primeiro administrador são criados por um seed no backend.

## Visão geral

```
Navegador ──► Next.js (mesmo domínio)
               ├─ páginas e componentes (React 19)
               ├─ proxy.ts: checagem otimista da sessão
               └─ rewrites: /api/*  ──►  FastAPI
```

O navegador nunca fala direto com o FastAPI. Ele chama `/api/*` no domínio do front, e o
`next.config.ts` repassa. Com isso o cookie de sessão é first-party, sem CORS e sem `SameSite=None`.

| Camada | Escolha | Papel |
|---|---|---|
| Framework | Next.js 16, App Router | Rotas, layouts, build |
| Componentes | shadcn/ui (Radix + Tailwind 4) | Botões, diálogos, selects acessíveis, código dentro do projeto |
| Dados do servidor | TanStack Query 5 | Cache, polling, mutations, estados de carregamento e erro |
| Estado do cliente | Zustand 5 | Seleção, filtros, diálogos, rascunhos, menu no celular |
| Formulários | react-hook-form + zod | Validação com os mesmos contratos da API |
| Testes | Jest (via `next/jest`) + Testing Library + user-event | Telas inteiras contra a API simulada, regras, stores e cliente HTTP. Cobertura mínima de 90% |

## Pastas

```
src/
├─ app/                       rotas (finas: montam layout e chamam a feature)
│  ├─ (auth)/login            login, sem menu
│  └─ (app)/                  painel da empresa (AppShell)
├─ components/
│  ├─ ui/                     shadcn/ui (não colocar regra de negócio aqui)
│  ├─ layout/                 shell, menu, cartão da empresa, cabeçalho de página
│  └─ feedback/               estados vazios, sem permissão, placeholders
├─ features/<dominio>/        tudo de um domínio junto
│  ├─ types.ts                schemas zod = contrato com o FastAPI
│  ├─ api.ts                  chamadas HTTP, validadas pelo schema
│  ├─ hooks.ts                useQuery / useMutation e chaves de cache
│  ├─ store.ts                estado de tela (Zustand), se precisar
│  ├─ constants.ts            rótulos e mapas de exibição
│  └─ components/             componentes do domínio
├─ lib/
│  ├─ api/client.ts           único ponto de saída para o backend
│  ├─ api/mock/               API simulada (NEXT_PUBLIC_API_MOCK=true)
│  ├─ permissions.ts          perfis e permissões (espelho do backend)
│  ├─ query-client.ts         padrões do TanStack Query
│  └─ format.ts               datas e moeda em pt-BR
├─ stores/                    stores globais de UI
├─ config/                    rotas, navegação e variáveis de ambiente
└─ proxy.ts                   antigo middleware.ts (nome novo no Next 16)
```

`src/features/conversations` é a referência completa. As outras telas estão com um
placeholder que lista o que falta e quais endpoints usar.

## Regra de ouro do estado

| Tipo de dado | Onde fica | Exemplo |
|---|---|---|
| Veio do servidor | TanStack Query | sessão, conversas, agentes, documentos |
| Estado de tela compartilhado entre componentes | Zustand | conversa selecionada, filtro, diálogo aberto, rascunho |
| Estado de um único componente | `useState` | mostrar ou ocultar senha |
| Campos de formulário | react-hook-form | transbordo, login |

Nunca copie resposta da API para o Zustand. Duas cópias do mesmo dado ficam dessincronizadas
depois da primeira mutation.

## Sessão e permissões

1. **Login.** `POST /auth/login`. O FastAPI grava um cookie httpOnly (`assessoria_session`) e devolve `{ id, name, email, role, company }`.
2. **proxy.ts.** Só confere se o cookie existe e manda para `/login?next=…`. Não valida nada.
3. **Shell.** `useSession()` chama `GET /auth/me`. Um 401 em qualquer chamada leva ao login.
4. **Empresa.** O backend descobre a empresa pela sessão. O front nunca envia id de empresa, então não há como pedir dados de outra.
5. **Permissões.** `lib/permissions.ts` mapeia perfil para permissões. No front elas só escondem menus e botões (`<Can>`, `RequirePermission`). O backend checa a mesma permissão em cada rota.
6. **Logout.** Limpa o cache do TanStack Query e as stores de tela.

O **Administrador** é o dono da plataforma (no mock, `admin@assessoria.example`). A dona da
empresa cliente entra como **Gerente**. Telas por perfil:

| Tela | Administrador | Gerente | Funcionário |
|---|:-:|:-:|:-:|
| Painel | ✓ | ✓ | ✓ |
| Conversas | todas | todas, distribui | fila e as que assumiu |
| Conhecimento | altera | altera | só consulta |
| Agentes | ✓ | ✓ (inclusive colocar no ar) | |
| Equipe | todos | gerentes e funcionários | |
| Canais | ✓ | | |
| Inteligência artificial (custo, provedores e modelos) | ✓ | | |
| Configurações (nome da empresa e do assessor) | ✓ | | |

| Permissão | Administrador | Gerente | Funcionário |
|---|:-:|:-:|:-:|
| channels:manage, usage:view, company:manage, team:manage_admins | ✓ | | |
| team:manage, agents:manage, knowledge:manage | ✓ | ✓ | |
| conversations:view_all, conversations:assign | ✓ | ✓ | |
| reports:view, knowledge:view, conversations:handle, agents:test | ✓ | ✓ | ✓ |

Na equipe, o gerente cadastra e altera gerentes e funcionários, mas não cria, promove nem altera
administradores (`team:manage_admins`, backend responde `403 admin_only`). Depois do login, o
funcionário abre em Conversas e os outros perfis no Painel.

## Contratos e API simulada

- Os schemas zod em `features/*/types.ts` têm os mesmos campos dos schemas Pydantic. Ao mudar um, mude o outro no mesmo PR, com revisão da outra pessoa.
- `api.ts` valida a resposta com o schema. Divergência entre front e back aparece como erro claro em desenvolvimento.
- Erros do backend seguem `{ code, message, details }` e viram `ApiError`. Mutations sem tratamento próprio mostram um toast.
- `lib/api/mock` responde as mesmas rotas, com as regras principais (fila, quem pode responder, o que o funcionário enxerga). Assim o front avança antes do endpoint existir.

## Criando uma tela nova (checklist)

1. Combine o contrato com quem faz o backend e escreva `types.ts` com zod.
2. Escreva `api.ts` usando `api.get/post` com `schema`.
3. Em `hooks.ts`, crie as chaves de cache e os hooks de query e mutation.
4. Adicione as rotas na API simulada, se o endpoint ainda não existir.
5. Monte os componentes em `features/<dominio>/components`, usando `components/ui`.
6. Deixe a página em `app/` fina: `PageHeader`, `RequirePermission` e o componente da feature.
7. Cubra estados de carregamento, vazio, erro e sem permissão.
8. Escreva o teste da tela (`tests/features/<feature>/*.test.tsx`, com `renderApp`) e das regras novas. `npm run test:coverage` precisa continuar acima de 90%.

## Particularidades do Next 16 neste projeto

- **Cache Components está ligado.** Ler `useSearchParams`, `params`, `cookies()` ou `headers()` exige `<Suspense>` em volta. Veja `app/(auth)/login/page.tsx`.
- **Navegar não desmonta a tela anterior** (React `Activity`). Estado local e diálogos podem continuar abertos ao voltar. Por isso a seleção e o diálogo da caixa de conversas ficam no Zustand.
- **Validação de navegação instantânea só onde for declarada.** O painel confere a sessão no navegador, então no servidor as páginas não têm o que pré-renderizar e a validação padrão acusaria "segmento descartado" em todas. Por isso o `next.config.ts` usa `instantInsights.validationLevel: "manual-warning"`. Se uma tela passar a buscar dados no servidor, declare `export const instant = true` nela.
- **Redirecionamento da raiz fica no `next.config.ts`** (`redirects`), não numa página com `redirect()`.
- **middleware.ts virou proxy.ts.**
- A documentação da versão instalada fica em `node_modules/next/dist/docs/`.

## Acessibilidade e movimento

- Alvos de toque com pelo menos 44px nos botões padrão.
- Componentes Radix cuidam de foco, teclado e leitores de tela. Use `Label` com `htmlFor` em todo campo.
- Mensagens novas entram em `role="log"` com `aria-live="polite"`.
- `prefers-reduced-motion` zera animações e transições (`globals.css`).
- Cores de estado (`success`, `warning`, `danger`, `info`) passam o contraste AA.

## Tema claro e escuro

- **Três opções**, no menu do usuário (rodapé da barra lateral): Claro, Escuro e Sistema (padrão, segue o sistema operacional e acompanha quando ele muda).
- **A escolha é da pessoa neste navegador**: fica no `localStorage` (`assessoria.theme`) e não passa pelo backend. Troca feita em outra aba vale nas demais.
- **Como funciona**: o tema escuro é a classe `dark` no `<html>`. O `globals.css` tem os tokens claros em `:root` e os escuros em `.dark`, com contraste AA conferido. A lógica fica em `lib/theme.ts`, o estado em `stores/theme-store.ts` e o `components/theme-sync.tsx` (montado nos `providers`) mantém a classe certa.
- **Sem piscar**: um script no `<head>` do `app/layout.tsx` aplica o tema salvo antes da primeira pintura (guia "preventing flash before hydration" do Next 16). Por isso o `<html>` tem `suppressHydrationWarning`. O script e o `readTheme`/`applyTheme` precisam dar o mesmo resultado, e há teste conferindo isso.
- **Cor nova sempre por token** (`bg-card`, `text-muted-foreground`, `border-warning/40`…). Classe fixa como `bg-slate-50` ou `border-amber-300` fica errada no escuro. Exceção: a barra lateral, que é escura nos dois temas.
- **Gráficos**: as cores das séries (`features/reports/colors.ts`) usam `light-dark(claro, escuro)` do CSS, que escolhe pela `color-scheme` do tema.

## Painel de observabilidade

`src/features/reports`, em `/painel`, para todos os perfis (`reports:view`).
Depois do login, administrador e gerente abrem no painel e o funcionário abre nas conversas.

| Bloco | O que mostra | Contrato |
|---|---|---|
| Agora | fila, em atendimento, com o bot, maior espera (a cada 10s) | `GET /reports/live` |
| Indicadores | conversas, % resolvida pelo bot, transbordos (auto e manual), tempo até assumir, p95 da primeira resposta, falhas | `GET /reports/overview?period=today\|7d\|30d` |
| Conversas por período | barras empilhadas: bot resolveu × transferidas | idem |
| Transbordos por motivo | automático × manual, mesma lista de motivos das conversas. "Regra de encaminhamento" (`rule`) aparece separada: são as conversas que as situações da empresa (Agentes) mandaram direto para a equipe, sempre automáticas | idem |
| Agentes | conversas, resolução, latência p50/p95, falhas, tokens | idem |
| Conhecimento | documentos mais citados e perguntas sem resposta (lacunas) | idem |
| Canais | volume e erros de entrega ou webhook | idem |

Os gráficos são HTML e CSS, sem biblioteca. As cores (`src/features/reports/colors.ts`, aplicadas via style) foram
validadas para daltonismo, todo gráfico tem legenda, valor ao passar o mouse ou focar com o
teclado, e "Ver dados em tabela". Ações na caixa de conversas invalidam o bloco "Agora".

No backend, esses números saem de agregações sobre `conversations`, `handoffs`, `runs`
(execuções do agente com latência, tokens e erro) e das fontes citadas em cada resposta.
Para o MVP, consultas SQL diretas bastam. Se ficar pesado, uma view materializada por dia resolve.

## Conhecimento

`src/features/knowledge`, em `/conhecimento`. Todos consultam (`knowledge:view`); administrador e
gerente alteram (`knowledge:manage`). Para o funcionário, somem o envio, a criação de base, a
edição de validade, reprocessar e desativar, e a validade aparece só como texto.

| Parte | Como funciona |
|---|---|
| Bases | abas com contagem, criação de base e marcação de base interna (nunca usada com clientes) |
| Adicionar conhecimento | um só diálogo com duas opções: **Enviar arquivo** (PDF, imagem JPG/PNG/WebP ou TXT, até 20 MB, multipart) ou **Escrever** (título, conteúdo). Arrastar para a área de envio abre o diálogo com o arquivo |
| Campo Base | lista vinda de `GET /knowledge-bases`; se a base certa não existe, "Nova base" cria ali mesmo, sem sair do formulário; sem nenhuma base, a criação já aparece aberta |
| Imagens e PDF escaneado | o backend lê o texto (OCR). A etapa aparece como "Texto lido da imagem". `fileType` no contrato: `pdf`, `image`, `txt` |
| Lista | estado calculado pelo backend: processando, pronto, agendado, vencido, erro, desativado; atualiza a cada 2s só enquanto algo processa |
| Detalhe | etapas do processamento, erro com "Reprocessar", validade editável, desativar e reativar |

**Validade.** Início incluso, fim não incluso. Os campos são digitados e exibidos no fuso da
empresa (`company.timezone` na sessão), não no do navegador, e vão para a API em ISO UTC
(`src/lib/datetime.ts`). Quem decide se um documento vale agora é o backend.

| Contrato | Uso |
|---|---|
| `GET /knowledge-bases` / `POST /knowledge-bases` | listar e criar bases |
| `GET /documents?baseId=` | lista (sem `baseId` = todas) |
| `POST /documents` (multipart: `file`, `baseId`, `validFrom?`, `validUntil?`) | enviar arquivo |
| `POST /documents/text` | explicação escrita |
| `PATCH /documents/{id}` (`validFrom`, `validUntil` ou `active`) | validade, desativar, reativar |
| `POST /documents/{id}/reprocess` | tentar de novo depois de um erro |

Na API simulada, o processamento avança sozinho em uns 7 segundos, e um arquivo com
"ilegivel" no nome falha na leitura do texto, para dar para ver o estado de erro.

**OCR no backend.** Para o MVP, o caminho mais simples é mandar a imagem (ou as páginas do
PDF sem texto) para um modelo com visão e pedir a transcrição. Lida bem com foto de tabela de
preço e cardápio, que é o caso comum. Fotos HEIC do iPhone não são aceitas por enquanto.

## Agentes (multi-agente)

`src/features/agents`, em `/agentes`, para o administrador (`agents:manage`).

O fluxo de criar, editar, colocar no ar e as versões está documentado com fluxograma no backend, em
[`docs/fluxos/agentes.md`](https://github.com/iguglielmini/assessor-ia-back/blob/main/docs/fluxos/agentes.md),
com excluir assistente, descartar o rascunho, o histórico de versões (`/agentes/versoes`) e voltar
para uma versão. Voltar carrega a versão no rascunho; só vale no atendimento depois de colocar no ar.

```
mensagem do cliente
      │
   ROTEADOR ── detecta intenções (LLM com saída estruturada: agente + confiança)
      │
      ├── confiança ≥ mínima ──► até N ESPECIALISTAS (multi-intenção), cada um com as suas bases
      │                              └── respostas juntadas numa só mensagem
      ├── nenhuma intenção clara ──► pergunta ao cliente (ou transfere, conforme configurado)
      └── regras de transbordo ──► fila da equipe
   (antes de tudo: uma situação da empresa bateu ──► fila da equipe, sem chamar especialista)
```

| Parte | O que configura |
|---|---|
| Regras de conduta | `guidelines` (como todos os assistentes se comportam; vão inteiras em toda resposta) e `reviewAnswers` (revisar cada resposta contra as regras antes de enviar; ligada por padrão) |
| Roteador | confiança mínima, quantos agentes por mensagem, o que fazer sem intenção clara, regras de transbordo automático. Decide pelo que cada assistente atende, pelos exemplos e pelo trecho mais próximo nas bases dele |
| Regras de encaminhamento | `handoffRules.alwaysHuman`: situações escritas pela empresa em que uma pessoa assume direto ("o cliente menciona Procon ou advogado"), **até 10, de 3 a 120 caracteres, sem repetir**. Valem antes de qualquer assistente e antes do pedido de pessoa: a conversa vai para a fila com o motivo `rule` e "Regra de encaminhamento: {regra}". São diferentes das regras de conduta (como falar) |
| Especialista | nome, **intenção** ("sobre o que ele atende"), perguntas de exemplo (opcionais), bases que pode consultar (base interna nunca), instruções ("como ele deve agir com o cliente"), se pode transferir, ativo. "Sugerir com IA" preenche intenção e exemplos pelos documentos das bases |
| Publicação | tudo é rascunho até publicar. Roteador e especialistas são publicados **juntos**, numa versão do conjunto, para o roteador nunca apontar para um agente que não está no ar |
| Simulador | conversa de teste no rascunho ou no publicado, com o histórico (várias intenções na mesma conversa); cada resposta mostra as intenções detectadas, a confiança, quem respondeu, as fontes e o motivo de transbordo |

**Tela.** Para quem não é da área técnica, a tela usa outro vocabulário: roteador vira
**Recepção**, especialista vira **Assistente**, intenção vira "sobre o que ele atende",
transbordo vira **Passar para a equipe** e publicar vira **Colocar no ar**. O código e os
contratos mantêm os nomes técnicos.

| Parte da tela | Como funciona |
|---|---|
| Fluxograma (`flow-map.tsx`) | quatro camadas fixas: Regras de conduta, Recepção, grade de assistentes (com busca a partir de 7) e "Quando o atendimento automático não resolve", com as duas saídas: "Não entendeu o assunto" (fallback da recepção) e "Precisa de uma pessoa" (regras de transbordo). "Precisa de uma pessoa" conta as situações ativas: as fixas ligadas mais as da empresa. Sem canvas livre nem seta por assistente: todos se ligam só à recepção, então a grade cresce sem virar emaranhado |
| Bloco "Precisa de uma pessoa" (`router-editor.tsx`) | as três caixas fixas e a lista editável "Passar direto para uma pessoa quando…": adicionar (o campo novo recebe o foco), editar no lugar, remover, contador "3 de 10" (o botão desliga no limite), contagem de caracteres quando passa de 120 e erro embaixo do campo ao salvar (curto, longo ou repetido). O resumo do bloco lista as situações da empresa |
| Resumo (`summary-dialog.tsx`) | clicar num bloco abre um modal só de leitura com a configuração dele. "Editar" leva para a tela do bloco; "Testar" fecha o modal e abre o teste |
| Telas de edição (`edit-screens.tsx`) | `/agentes/regras` e `/agentes/recepcao` (o mesmo `RouterEditor` com `section`, salvo inteiro no `PUT /agents/router`), `/agentes/novo` e `/agentes/assistentes/{id}` (`SpecialistEditor`). Criar um assistente leva para a tela dele (`router.replace`). Rodapé fixo com Salvar e Descartar |
| Vários assuntos | a API devolve **uma parte só**, assinada "A + B" (`agentId: null`), com a resposta já juntada e as fontes de todos; quem foi chamado fica em `trace.intents` |
| Teste (`test-panel.tsx`) | abre ao lado do fluxograma ("Testar uma mensagem" ou "Testar" no resumo). As sugestões são o primeiro exemplo de cada assistente ativo, mais um cumprimento e um pedido de pessoa (`simulatorSuggestions`) |
| Teste | o caminho da última mensagem acende no fluxograma (`test-path.ts`) e a resposta é explicada em uma frase. Os números ficam em "Ver detalhes". Quando uma regra de encaminhamento bate, a frase diz qual situação bateu e o detalhe explica que nenhum assistente foi consultado |

| Contrato | Uso |
|---|---|
| `GET /agents` | roteador, especialistas (rascunho + estado `new`/`changed`/`published`) e versão publicada |
| `PUT /agents/router` | salvar rascunho do roteador, com `handoffRules.alwaysHuman: string[]` (`422 invalid_router` fora dos limites ou com repetida). Sem o campo, o backend mantém a lista salva |
| `POST /agents/specialists`, `PUT /agents/specialists/{id}` | criar e salvar rascunho de especialista |
| `POST /agents/publish` | publicar o conjunto como nova versão |
| `POST /agents/test` (`version`, `history`, `text`) | simulador. No backend real: `run_id` + consulta |
| `POST /agents/suggest` (`name`, `baseIds`) | "Sugerir com IA": `{intent, examples}`; `422 no_bases` / `no_documents` |

**Para o backend (LangGraph).** O grafo é: `router` → `Send` para cada especialista
escolhido (execução em paralelo) → `compose` junta as partes → `guard` aplica as regras de
transbordo. O roteador recebe nome, intenção, exemplos e o trecho mais próximo nas bases de cada
especialista **ativo da versão publicada** e devolve `[{agent_id, confidence}]`. Cada especialista filtra o RAG pelas
suas bases e pela validade. O pedido de "falar com uma pessoa" deve ser detectado pela
intenção, nunca por palavra solta (o simulador tem um teste para "frete para João Pessoa").
Na API simulada, uma regra de encaminhamento bate quando uma palavra marcante dela (5 letras ou mais,
fora as genéricas como "cliente" e "menciona") aparece na mensagem; no backend, a Recepção decide
pelo sentido. Contrato completo da fatia 2.1 no `docs/ARCHITECTURE.md` do back, seção "Contrato com o
front (fatia 2.1)".

**Conversa social.** Cumprimento, agradecimento e despedida são intenções da própria recepção
(`outcome: "greeted"`), sem chamar especialista. No primeiro contato, o assessor se apresenta com
o aviso de privacidade de Configurações (`GET /chat-settings`) e diz em que pode ajudar, listando
os assistentes ativos; depois, responde curto ("Oi de novo! Em que mais posso te ajudar?").
Cumprimento seguido de pergunta ("Bom dia! Quanto custa o Trilha Pro?") segue para os
assistentes só com a pergunta. No simulador isso é por expressão regular no começo da mensagem;
no backend, o roteador devolve a intenção social junto com as dos especialistas.

## Foto, vídeo e arquivo do cliente

Decisão 0017 do backend: nenhuma imagem ou arquivo enviado pelo cliente é lido, baixado, guardado ou
mostrado (pode ser documento pessoal). A API guarda só o tipo e o tamanho.

- Contrato: cada `Message` tem `media: {kind: "image" | "video" | "document" | "audio", sizeBytes: number | null, durationSeconds: number | null, transcribed: boolean} | null`
  (`features/conversations/types.ts`). O campo é obrigatório; `null` para mensagem comum.
- `MessageBubble` mostra **"Imagem restrita"** (image) ou **"Arquivo restrito"** (video e document), com o
  ícone de cadeado e a explicação (`MEDIA_HELP`) ao passar o mouse e para leitor de tela. **Nunca**
  miniatura, link, player ou nome de arquivo; o texto técnico do marcador também não aparece.
- Logo depois, o bot manda o aviso de segurança (rótulo "Aviso de segurança"). Com legenda, a legenda
  aparece como mensagem comum, respondida pelo agente.
- Mock: a conversa do Rafael (Telegram) tem uma foto e o aviso. Teste em
  `tests/features/conversations/restricted-media.test.tsx`.
- WhatsApp: se a API não conseguir apagar a mídia da conta do Twilio, a tela de Canais mostra o evento
  `media_not_deleted` (atenção, "Apague no Twilio").

## Áudio do cliente

Decisão 0018 do backend: o áudio que o cliente manda pelo WhatsApp ou pelo Telegram é transcrito e
descartado. A transcrição é o `text` da mensagem e segue como uma mensagem escrita (o agente responde).

- Contrato: `media: {kind: "audio", sizeBytes, durationSeconds, transcribed}`. `transcribed: false` quando
  não deu para transcrever (falha, áudio sem fala, mais de 3 minutos): aí o `text` é um marcador técnico,
  que a tela não mostra.
- `MessageBubble` mostra **"Áudio · 0:42"** com o ícone de microfone e o rótulo **"Transcrição automática"**,
  seguido do texto. Sem transcrição, "Não foi possível transcrever este áudio...". **Sem player**: o áudio
  não existe mais e não pode ser ouvido depois. A explicação (`AUDIO_HELP`) aparece ao passar o mouse e
  para leitor de tela.
- Ouvir o áudio e ver fotos e arquivos ficam para a etapa futura de mídia guardada (pendência no backend).
- Mock: a última mensagem da Larissa é um áudio transcrito de 3 s. Teste em
  `tests/features/conversations/audio-message.test.tsx`.

## Canais

`src/features/channels`, em `/canais`, para o administrador (`channels:manage`). Um cartão por
canal, todos com a mesma estrutura (situação em uma palavra, dados e o próximo passo), e os
eventos recentes embaixo.

| Canal | Fluxo na tela |
|---|---|
| Telegram | passo a passo: criar o bot no @BotFather, colar e **validar** o token (getMe, não salva), **conectar** (salva cifrado e registra o webhook com `secret_token`). Conectado: dados mascarados, enviar teste (vai para a última pessoa que falou com o bot) e desconectar |
| WhatsApp (Twilio Sandbox) | 1. Account SID, Auth Token e código do Sandbox, validados na API do Twilio. 2. URL do webhook para colar em "When a message comes in". 3. `join código` pelo celular, com link `wa.me` pronto. Uma única **verificação** confirma 2 e 3: o join chegou ao webhook com assinatura válida |
| Chat interno | sempre ativo, sem configuração. "Abrir chat de teste" leva ao teste da tela de Agentes |
| Eventos | atualizam a cada 10 s. Filtro "Pedem atenção". Duplicado, assinatura inválida, envio incerto, envio recusado e mídia não apagada no Twilio têm uma explicação simples na própria linha |

| Contrato | Uso |
|---|---|
| `GET /channels` | estado dos três canais, credenciais só mascaradas |
| `POST /channels/telegram/validate` (`token`) | `{botUsername, botName}` ou 422 com mensagem |
| `POST /channels/telegram` (`token`) | conecta e registra o webhook |
| `POST /channels/whatsapp` (`accountSid`, `authToken`, `joinCode`) | salva as credenciais validadas |
| `POST /channels/whatsapp/verify` | 409 `not_joined` com orientação, ou o estado conectado |
| `POST /channels/{telegram\|whatsapp}/test`, `DELETE /channels/{telegram\|whatsapp}` | teste e desconexão |
| `GET /channels/events?limit=20` | `{at, channel, kind, summary, result}`; `kind` em received, replied, duplicate, invalid_signature, uncertain_delivery, send_failed, media_not_deleted, connected, test_sent |

**Para o backend.** Deduplicar pela chave do provedor (`update_id` no Telegram, `MessageSid` no
Twilio) antes de enfileirar. Validar `X-Telegram-Bot-Api-Secret-Token` e `X-Twilio-Signature`
antes de qualquer processamento e registrar a rejeição como `invalid_signature`. Envio sem
confirmação dentro do tempo limite vira `uncertain_delivery` e não é reenviado automaticamente,
para o cliente não receber mensagem em dobro.

**Erros na tela.** Mutation que mostra o erro no próprio formulário usa `meta: { inlineError: true }`;
sem isso o `MutationCache` mostra um aviso global. Um `onError` passado no `mutate()` não desliga
o aviso global.

## Equipe

`src/features/team`, em `/equipe`, para o administrador (`team:manage`). Sem convite por e-mail:
o administrador cadastra a pessoa com uma senha provisória e passa os dados por um canal dele.

| Parte | Como funciona |
|---|---|
| Lista | pessoa (iniciais, nome, e-mail), perfil, situação e último acesso. "Aguardando primeiro acesso" vem primeiro, desativados por último. Busca a partir de 6 pessoas. Abaixo de `md`, perfil e situação viram etiquetas embaixo do nome |
| Cadastrar | nome, e-mail, perfil em cartões com uma frase sobre o que cada um faz e senha provisória já gerada (`crypto.getRandomValues`, formato `rovi-4827-tamu`, sem caracteres parecidos). Depois de salvar, mostra os dados uma única vez, com "Copiar mensagem com os dados" |
| Ações por pessoa | mudar perfil, redefinir senha (gera outra provisória e volta a "aguardando primeiro acesso"), desativar ou reativar. Desativar devolve as conversas dela para a fila |
| Proteções | ninguém muda o próprio perfil ou acesso, e a empresa nunca fica sem administrador ativo. A tela já bloqueia, e o backend recusa com `409 last_admin` e `409 self_change` |
| Primeiro acesso | `mustChangePassword` na sessão. O login e o `AppShell` mandam para `/primeiro-acesso`, onde a pessoa cria a própria senha (`POST /auth/password`) |
| Esqueci minha senha | no login, explica que o administrador redefine a senha na tela Equipe |

Regra de senha (provisória e definitiva, igual no backend): pelo menos 8 caracteres, com letra e
número (`features/auth/password.ts`). Login de quem está desativado responde `403 account_disabled`.

| Contrato | Uso |
|---|---|
| `GET /team/members` | `{id, name, email, role, status: invited\|active\|disabled, lastLoginAt, createdAt}` |
| `POST /team/members` | `{name, email, role, temporaryPassword}`; `409 email_taken` |
| `PATCH /team/members/{id}` | `{role?}` ou `{active?}` |
| `POST /team/members/{id}/reset-password` | `{temporaryPassword}` |
| `POST /auth/password` | `{password}`, devolve a sessão sem `mustChangePassword` |

## Inteligência artificial

`src/features/ai`, em `/ia`, só para o administrador (`usage:view`). As chaves dos provedores são
da plataforma. Duas abas:

| Aba | O que tem |
|---|---|
| Uso e custo | período (7 dias, 30 dias, este mês); orçamento do mês com previsão no ritmo dos últimos 7 dias e aviso a partir de 80% ou quando a previsão passa do limite; custo, conversas e custo por conversa resolvida pela IA, com variação; **economia com cache** do período (some quando não houve cache; diz quanto custou a mais quando gravar pesou mais que ler); custo por dia empilhado por provedor (mesmas três cores validadas do Painel, com tabela); custo por etapa (na etapa Áudio, os minutos transcritos, de `byStage[].seconds`) e por modelo, com as chamadas que caíram no modelo reserva |
| Provedores e modelos | um cartão por provedor (validar, trocar e remover a chave, que volta só mascarada); modelo principal e reserva por etapa (Recepção, Assistentes, Leitura de documentos, Leitura de imagens, Áudio), só com modelos que servem para a etapa e cujo provedor tem chave, com nível e custo estimado por mil conversas (na etapa Áudio, custo por minuto de áudio, `perMinute`). O cartão "Assistentes" explica que a revisão das respostas e a junta de vários assuntos usam o mesmo modelo; orçamento mensal e o que fazer ao chegar nele. Com "trocar para os modelos mais econômicos", a tela avisa quais etapas já estão no mais econômico (`atCheapest`): nelas, só o aviso vale |

**Padrão de empresa nova** (igual ao backend, decisão 0016 de lá): Recepção e Assistentes em Claude Haiku 5.5
com GPT-5.4 mini de reserva, Leitura de documentos em text-embedding-3-small e Leitura de imagens em
Claude Opus 5.5, Áudio em GPT Transcribe com Gemini 3.5 Flash-Lite de reserva. A API simulada usa o mesmo
catálogo de modelos do backend.

Trocar o modelo de uma etapa vale na hora, com confirmação (na leitura de documentos, avisa que os
documentos precisam ser lidos de novo). O backend recusa remover a chave de um provedor em uso
(`409 provider_in_use`) e usar modelo de provedor sem chave.

**Para o backend.** Cada chamada de modelo grava em `llm_usage`: empresa, conversa, agente, etapa,
provedor, modelo, tokens de entrada e saída, latência, se foi reserva, e o custo calculado pela
tabela de preços vigente (versionada) e convertido pela cotação do dia. Os tokens vêm da própria
resposta dos provedores (`usage_metadata` no LangChain). O front só lê agregados.

| Contrato | Uso |
|---|---|
| `GET /ai/config` | provedores (chave mascarada), catálogo de modelos com preço (`perMinute` nos que transcrevem áudio), modelo por etapa (com `atCheapest`: o principal já é o mais barato entre os provedores conectados; no Áudio, pelo custo por minuto) e orçamento |
| `GET /ai/usage?period=7d\|30d\|month` | agregados do período, mês corrente, quebras por dia, etapa (com `seconds` de áudio) e modelo, e `cache: {readTokens, writeTokens, savings}` (economia em reais, pode ser negativa) |
| `PUT /ai/providers/{provider}` (`key`), `DELETE /ai/providers/{provider}` | validar e salvar, ou remover, a chave |
| `PUT /ai/stages/{stage}` (`modelId`, `fallbackModelId`) | modelo da etapa |
| `PUT /ai/budget` (`monthlyLimit`, `onLimit: alert\|downgrade`) | orçamento |

## Testes

Os testes usam Jest (`jest.config.ts`, montado com `next/jest`) e ficam em `tests/`, espelhando
`src/` (`tests/features/team/…` testa `src/features/team/…`). `npm test` roda tudo com cobertura,
`npm run test:watch` fica observando, e a cobertura **falha abaixo de 90%** em statements,
branches, functions ou lines. Fora da conta só ficam os componentes base de `components/ui`
(formato do shadcn, sem regra de negócio).

| Tipo | Como |
|---|---|
| Telas | `renderApp(<Pagina />, { as: "marina" })` (`tests/support/render.tsx`) renderiza a página real com o QueryClient do app, o Toaster e a sessão do usuário escolhido na API simulada. O teste clica e digita com `user-event`, como uma pessoa, e confere o que aparece na tela. Buscas por papel e nome acessível (`getByRole("button", { name: … })`), o que também garante a acessibilidade |
| Falhas | `tests/app/error-states.test.tsx` faz a API falhar ao carregar cada tela e confere o "Tentar de novo"; `tests/app/mutation-errors.test.tsx` faz as gravações falharem e confere o erro no próprio formulário |
| Regras e API simulada | testes de unidade em `tests/lib/api/mock`, `tests/lib/permissions*` e nos `types`/helpers de cada feature |
| Cliente HTTP e proxy | `tests/lib/api/client*.test.ts` troca o `fetch` por um falso; `tests/proxy.test.ts` roda em ambiente node |

Combinados que valem para todo teste novo:

- **Globais explícitos.** `injectGlobals` está desligado, então `describe`, `it`, `expect` e `jest` vêm de `@jest/globals`.
- **API simulada.** O `jest.setup.ts` deixa `NEXT_PUBLIC_API_MOCK=false` (cliente HTTP de verdade). Teste que renderiza tela começa com `import "@test/mock-api";` como **primeiro** import, porque `src/config/env.ts` lê a variável ao carregar.
- **`jest.mock` não sobe para o topo.** Com `jest` importado de `@jest/globals`, o transformador do Next mantém o `jest.mock` onde ele está, depois dos imports. Quem depende do módulo trocado é carregado depois, com `jest.requireActual<typeof import("…")>("…")` (veja `tests/lib/query-client.test.ts`).
- **Navegação.** `next/navigation` é trocado no setup por um roteador falso (`tests/support/navigation.ts`), que guarda as navegações para o teste conferir. O redirecionamento de página inteira passa por `src/lib/browser.ts`, que o teste troca por um `jest.fn`, porque o jsdom não navega.
- **Arquivos `*.cases.test.ts`.** Complementam um teste de mesmo nome com casos de borda.

A latência da API simulada é desligada quando `NODE_ENV=test`.

## Atualização em tempo real

No MVP é polling: lista a cada 10s e conversa aberta a cada 5s (`features/conversations/constants.ts`).
O polling da caixa para sozinho quando a tela fica oculta; o dos avisos (abaixo) continua.
WebSocket ou SSE pode entrar depois sem mudar os componentes, só os hooks.

## Avisos de transbordo

Quem atende (`conversations:handle`) é avisado em **qualquer tela** quando uma conversa precisa dele.
O `AppShell` consulta `GET /conversations/attention` a cada 10s, inclusive com a aba em segundo plano
(`useAttention`, `features/conversations/alerts.ts`). Regras e contrato no `docs/ARCHITECTURE.md` do
back e na decisão 0014 de lá.

| O quê | Como |
|---|---|
| Número no menu "Conversas" e no título da aba, "(3) Conversas" | total de itens; o título se mantém quando o Next troca o `<title>` |
| Aviso na tela (toast) | quando uma conversa **entra** num estado: "Nova conversa na fila", "Transferida para você", "Aguardando sua resposta", com contato, canal e motivo, e o botão **Abrir**. A primeira leitura não avisa. Mais de 3 de uma vez viram um aviso só com o total |
| Notificação do sistema | só se a pessoa ligar em **Avisos** (tela Conversas), que pede a permissão ao navegador, e só com a aba escondida. Clicar abre a conversa |
| Som | opcional, também em **Avisos**; gerado na hora (Web Audio), sem arquivo |
| Lista | a fila vem no topo, da espera mais antiga para a mais nova, com "Esperando há 6 min · motivo"; conversas suas ganham o selo "Aguardando sua resposta" ou "Transferida para você" |
| Faixa da conversa na fila | "Na fila há 6 min · motivo. Assuma para responder. O bot está pausado." |

As preferências (notificação e som) ficam no `localStorage` (`assessoria.alerts`), por navegador.
Os avisos **nunca** mostram texto de mensagem nem a nota do transbordo (LGPD): a notificação do
sistema pode aparecer com a tela bloqueada.

## Decisões em aberto

- Se o Painel do funcionário deve mostrar os números da empresa inteira ou só os dele. Hoje mostra os da empresa.
- Os componentes de `components/ui` foram escritos no formato do shadcn/ui. `npx shadcn add <componente>` funciona normalmente para adicionar outros.

## Configurações

`src/features/settings`, em `/configuracoes`, só para o administrador (`company:manage`).

| Parte | Como funciona |
|---|---|
| Empresa | nome da empresa. Ao salvar, o nome muda na sessão em cache e o cartão da empresa no menu troca na hora |
| Assessor | nome do assessor e link da política de privacidade (opcional). Os dois entram no aviso de privacidade da primeira mensagem ao cliente; a tela mostra a prévia enquanto a pessoa digita (`noticePreview`, mesmo texto do backend) e, depois de salvar, o texto que o backend devolveu |

| Contrato | Uso |
|---|---|
| `PATCH /company` (`name`) | renomear a empresa; devolve a `Company` da sessão |
| `GET /chat-settings` | `{assistantName, privacyPolicyUrl, privacyNotice}` |
| `PUT /chat-settings` (`assistantName`, `privacyPolicyUrl`) | salvar; `422 invalid_assistant_name` ou `invalid_policy_url` |

