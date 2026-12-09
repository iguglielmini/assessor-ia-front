---
name: AssessorIA
description: Painel de atendimento com IA, desenhado como um painel de azulejos modernista.
colors:
  background: "#f3f5f9"
  foreground: "#131826"
  card: "#ffffff"
  primary: "#1e3a9c"
  primary-foreground: "#ffffff"
  primary-soft: "#d6e0fb"
  primary-soft-foreground: "#142a73"
  secondary: "#eef1f6"
  muted: "#eef1f6"
  muted-foreground: "#4a5368"
  accent: "#eaf0fd"
  accent-foreground: "#1a3488"
  border: "#dde2ec"
  input: "#c5ccda"
  ring: "#1e3a9c"
  destructive: "#b91c1c"
  success: "#0f6b45"
  success-soft: "#e3f5ec"
  warning: "#7a4f00"
  warning-soft: "#fbf0d9"
  danger: "#a11d1d"
  danger-soft: "#fde6e6"
  info: "#2f3b57"
  info-soft: "#e6e9f1"
  tile-cobalt: "#1e3a9c"
  tile-ochre: "#d9962b"
  tile-ink: "#131826"
  tile-ground: "#ffffff"
  sidebar: "#14286b"
  sidebar-foreground: "#c8d3f5"
  sidebar-primary: "#e8a93a"
  sidebar-accent: "#1d3585"
  sidebar-accent-foreground: "#ffffff"
  sidebar-border: "#2a4394"
  sidebar-muted: "#9fb0e6"
typography:
  display:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 118"
  headline:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 118"
  title:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.25
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "'tnum'"
  label:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.33
    fontFeature: "'tnum'"
rounded:
  tile: "3px"
  tile-avatar: "5px"
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  bubble: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "20px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "44px"
  button-primary-disabled:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.muted-foreground}"
    rounded: "{rounded.lg}"
    height: "44px"
  button-outline:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "44px"
  button-outline-primary:
    backgroundColor: "{colors.card}"
    textColor: "{colors.primary}"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "44px"
  button-outline-destructive:
    backgroundColor: "{colors.card}"
    textColor: "{colors.danger}"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "44px"
  button-outline-destructive-hover:
    backgroundColor: "{colors.danger-soft}"
    textColor: "{colors.danger}"
  button-ghost-hover:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-foreground}"
  badge-brand:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-foreground}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
    typography: "{typography.label}"
  badge-success:
    backgroundColor: "{colors.success-soft}"
    textColor: "{colors.success}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  badge-warning:
    backgroundColor: "{colors.warning-soft}"
    textColor: "{colors.warning}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  badge-danger:
    backgroundColor: "{colors.danger-soft}"
    textColor: "{colors.danger}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  badge-info:
    backgroundColor: "{colors.info-soft}"
    textColor: "{colors.info}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  badge-neutral:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.xl}"
    padding: "20px"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    padding: "0 12px"
    height: "44px"
  sidebar:
    backgroundColor: "{colors.sidebar}"
    textColor: "{colors.sidebar-foreground}"
    width: "256px"
    padding: "20px 14px"
  sidebar-item-active:
    backgroundColor: "{colors.sidebar-accent}"
    textColor: "{colors.sidebar-accent-foreground}"
    rounded: "{rounded.md}"
    height: "44px"
  sidebar-count:
    backgroundColor: "{colors.sidebar-primary}"
    textColor: "{colors.sidebar}"
    rounded: "{rounded.full}"
  tile:
    backgroundColor: "{colors.tile-ground}"
    rounded: "{rounded.tile}"
    size: "20px"
  tile-avatar:
    backgroundColor: "{colors.tile-ground}"
    rounded: "{rounded.tile-avatar}"
    size: "28px"
  tile-wall:
    backgroundColor: "{colors.tile-ground}"
  kpi-row:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.xl}"
    padding: "16px 20px"
  attention-strip:
    backgroundColor: "{colors.warning-soft}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    padding: "16px 20px"
---

# Design System: AssessorIA

## Overview

**Creative North Star: "O Painel de Azulejos"**

O painel do AssessorIA é desenhado como um painel de azulejaria modernista, no espírito dos painéis modulares de Athos Bulcão em Brasília. A identidade vem de módulos geométricos repetidos, não de cartões genéricos de SaaS: um fundo branco-azulejo levemente frio, tinta quase preta, o cobalto como cor da marca e o ocre como segunda cor. Cada assistente e cada base de conhecimento tem o seu azulejo 2x2, gerado a partir do nome, e esse azulejo se repete em toda a interface onde aquele assistente ou base aparece.

É uma ferramenta de operação: densa, calma e legível, com texto de interface em 14px, números tabulares e alvos de toque de 44px, porque o atendimento acontece primeiro no celular. A tipografia usa uma família só (Archivo); a hierarquia nos títulos vem da largura expandida, como num letreiro modernista, e não de uma segunda fonte. O menu lateral é um bloco de cobalto profundo que fica parado enquanto as páginas trocam; o conteúdo vive em superfícies brancas e planas, separadas por bordas finas.

O mundo recusa o admin cinza do shadcn com um acento teal: sem gradientes, sem vidro, sem cartões com sombra.

**Key Characteristics:**
- Cobalto (#1e3a9c) é a marca e é o assessor; o ocre marca destaque no menu lateral, nos azulejos e o trabalho humano nos gráficos.
- Uma família tipográfica (Archivo variável), com títulos em largura 118%.
- Superfícies planas com borda de 1px; sombra só em camadas que flutuam.
- Raios curtos (4 a 12px); pílulas só para selos e contagens.
- Azulejo determinístico por assistente e base, sempre ao lado do nome; parede de azulejos onde sobra espaço.
- Tema claro e escuro com contraste AA conferido em todos os pares.

## Colors

Paleta de azulejo: branco frio, tinta, cobalto e ocre, mais quatro cores de estado em pares "forte sobre suave". Não há violeta nem laranja em lugar nenhum.

### Primary
- **Cobalto Azulejo** (`primary`): a marca. Botão principal, links, anel de foco, aba de período ativa (borda inferior de 2px), série do assessor nos gráficos, ponto de "publicado" no diagrama.
- **Cobalto Lavado** (`accent` / `accent-foreground`): o assessor falando. Fundo dos balões do assessor (com borda `primary` a 15%), selo `brand` ("Com o assessor"), item selecionado da lista de conversas, hover de botões ghost e outline.
- **Cobalto Suave** (`primary-soft` / `primary-soft-foreground`): avatares de contato e destaques da marca que pedem mais presença que o `accent`.
- **Cobalto Profundo** (`sidebar`): o bloco do menu lateral, com `sidebar-accent` (#1d3585) no item ativo e no hover, `sidebar-border` nas divisões e `sidebar-muted` nos rótulos de grupo.

### Secondary
- **Ocre do Menu** (`sidebar-primary`): só dentro do menu lateral. Ícone do item ativo, contagem de conversas que precisam de alguém (texto em `sidebar` sobre ocre), avatar da empresa.
- **Ocre do Azulejo** (`tile-ochre`): dentro dos azulejos e na série humana dos gráficos. Não passa contraste como texto sobre branco.

### Tertiary (estados)
- **Verde Resolvido** (`success` sobre `success-soft`): resolvido, publicado, canal sem erros. Não marca pessoas.
- **Ocre Escuro de Aviso** (`warning` sobre `warning-soft`): a pessoa da equipe que está atendendo ("Com Carlos", "Com você", faixa "Você está atendendo"), rascunho não publicado, faixa "Precisa de atenção", alterações não salvas, assistente sem base. É o ocre do mundo escurecido até passar AA.
- **Vermelho da Fila** (`danger` sobre `danger-soft`): quem espera. Tempo de espera na lista, selo "Na fila", "Reclamação", contagem da fila (sólido `danger` com texto branco), faixa de alerta na conversa, botão `outline-destructive`.
- **Tinta Informativa** (`info` sobre `info-soft`): origem do transbordo ("Automático", "Manual", só no detalhe da conversa), selo "Novo" e estados informativos do simulador. É a tinta do azulejo clareada, não uma cor nova.
- **Vermelho Destrutivo** (`destructive`, #b91c1c): botão cheio de ação destrutiva e borda de campo inválido.

### Neutral
- **Branco-Azulejo** (`background`): o fundo da página, levemente frio.
- **Branco do Cartão** (`card`, também `popover` e `tile-ground`): toda superfície de conteúdo, campos e botões outline.
- **Tinta** (`foreground`, também `tile-ink`): texto e a terceira cor dos azulejos.
- **Cinza Frio** (`secondary` / `muted`): trilho do filtro segmentado, selo neutro, botão desabilitado.
- **Texto Secundário** (`muted-foreground`): descrições, horários, legendas.
- **Rejunte** (`border`): bordas de cartões, listas e tabelas. **Campo** (`input`): bordas de campos e botões outline, um tom acima.

### Tema escuro
O escuro troca os valores sob os mesmos nomes (classe `dark` no `<html>`): fundo `#0b1020`, cartão `#121a2e`, tinta `#e6e9f2`, texto secundário `#a3acc2`, `primary` vira cobalto claro `#8fa6f0` com texto `#0b1430`, `accent` `#1a2650`, bordas `#263150`/`#34405f`. Os estados invertem: cor clara sobre fundo escuro (`success` `#7fdcaa` sobre `#0c2e20`, `warning` `#f2c46b` sobre `#33250a`, `danger` `#fca5a5` sobre `#3b0d0d`, `info` `#c3cbe0` sobre `#1d2539`). O menu fica num cobalto mais saturado que o fundo (`#13245e`, borda `#24387a`) e o azulejo troca o chão para a cor do cartão. Valores completos no sidecar.

### Gráficos
As séries ficam em `src/features/reports/colors.ts`, aplicadas via `style` com `light-dark()`, e usam só as cores do azulejo: assessor em cobalto (`#1e3a9c` / `#8fa6f0`), trabalho humano em ocre (`#d9962b` / `#e8a93a`), transbordo automático em tinta (`#131826` / `#d5dbeb`), trilho `#eef0f3` / `#1f2937`. O ocre fica abaixo de 3:1 contra o fundo, por isso todo gráfico que o usa tem legenda, valor no hover/foco e tabela.

### Named Rules
**The Cobalt Is the Assessor Rule.** Cobalto identifica a marca e a IA que atende: balão, selo `brand`, série `bot`. Uma pessoa da equipe nunca aparece em cobalto: aparece em ocre em todo lugar, no balão das mensagens dela (`warning-soft`), no selo e na faixa (`warning`) e nos gráficos (`tile-ochre`, "Pela equipe").

**The Ochre Stays Home Rule.** O ocre vivo (`sidebar-primary`, `tile-ochre`) só existe no menu lateral, dentro dos azulejos e como preenchimento da série humana nos gráficos. Como texto ou fundo de conteúdo, o ocre vira `warning` (#7a4f00) e significa "ainda não está no ar" ou "precisa de atenção".

**The Red Means Waiting Rule.** `danger` é reservado para quem está esperando ou para algo quebrado. Variação de KPI fica em cor neutra, porque subir nem sempre é bom.

## Typography

**Display Font:** Archivo variável (eixos de peso 100-900 e largura 62-125%), com fallback `ui-sans-serif, system-ui, sans-serif`
**Body Font:** Archivo, mesma família, largura normal

**Character:** Uma família só. Nos títulos, a classe `font-display` abre a largura para 118% com `-0.01em` de espaçamento, desenhando o letreiro largo do modernismo; no resto, Archivo em largura normal é uma sans de interface firme e neutra. Números são sempre tabulares (`font-variant-numeric: tabular-nums` no `body`, `td` e `th`).

### Hierarchy
- **Display** (600, 1.875rem, expandida 118%): título de página (`PageHeader`). Na tela de login, 2.25rem sobre o cobalto.
- **Headline** (600, 1.5rem, expandida 118%): número dos KPIs e título de página no celular quando o cabeçalho é `compact`.
- **Title** (600, 1rem): título de cartão. Títulos de seção de gráfico (`ChartCard`) e do diagrama do assessor também saem em `font-display` expandida; subtítulos de grupo (h3) ficam em 600 e 0.875rem na largura normal. Nomes em listas usam 600 em 0.875rem.
- **Body** (400, 0.875rem, line-height 1.5): todo o texto da interface. Descrições de página em `leading-relaxed`, até `max-w-2xl`.
- **Label** (600, 0.75rem): selos, contagens, rótulos de grupo do menu, legendas de gráfico. Metadados (horários, dicas) usam 0.75rem em 400 com `muted-foreground`.

O tempo de espera na fila também usa `font-display` em `danger`: 0.875rem normalmente e 1.125rem a partir de 10 minutos, para o número crescer com a espera.

### Named Rules
**The One Family Rule.** Archivo é a única família. Hierarquia de título vem da largura (`font-display`, 118%) e do peso 600, nunca de uma segunda fonte.

**The Tabular Rule.** Todo número (espera, contagem, horário, percentual) é tabular, para alinhar na coluna.

Títulos usam `text-wrap: balance`; parágrafos e itens de lista usam `text-wrap: pretty`.

## Layout

Estrutura de aplicativo: menu lateral fixo de 256px em cobalto profundo no desktop (`lg`, 1024px, para cima), que vira gaveta deslizante no celular com fundo escurecido e um cabeçalho branco fixo com o botão de menu e o logo. O conteúdo ocupa o resto com `16px`/`24px` de respiro no celular e `32px` a partir de `md`.

Ritmo de espaçamento em múltiplos de 4px: `16px` e `20px` entre blocos e dentro de cartões, `8-12px` entre elementos de uma linha, `4px` entre itens do menu e `20px` entre grupos do menu. O cabeçalho de página fica a `24px` do conteúdo (`16px` no celular quando `compact`).

Conversas: no desktop, lista de 340px e conversa ocupando o resto, as duas com altura da janela (`100dvh - 10rem`, mínimo 480px); os detalhes da conversa viram uma coluna de 280px só a partir de `2xl` e ficam recolhíveis abaixo disso. No desktop, o cabeçalho da conversa e a ação principal dividem a mesma faixa, com "Detalhes" ao lado da ação. No celular, lista e conversa são telas alternadas, a conversa vai de borda a borda (sem cartão recuado abaixo de `md`, só bordas em cima e embaixo) e as ações principais ("Assumir conversa", "Transferir") ocupam a largura toda. Debaixo da fila, no desktop, o espaço que sobra vira uma parede de azulejos. Painel: KPIs numa faixa única com três colunas a partir de `sm`, gráficos em grades `3fr/2fr` e `1fr/1fr` a partir de `xl`.

Menu agrupado em "Atendimento" e "Configuração"; o rótulo de grupo some quando só existe um grupo.

## Elevation & Depth

O sistema é plano. Profundidade vem de camadas de tom (fundo branco-azulejo, cartão branco, trilho `muted`) e de bordas de 1px na cor `border`, como o rejunte entre azulejos. Sombra só aparece no que flutua acima da página ou no segmento ativo de um controle segmentado.

### Shadow Vocabulary
- **Segmento ativo** (`box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)`, `shadow-sm`): a opção escolhida num filtro ou período segmentado, branca sobre o trilho `muted`.
- **Camada flutuante** (`box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)`, `shadow-lg`): menus, selects e dicas de gráfico.
- **Diálogo** (`box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)`, `shadow-xl`): só no diálogo modal.

### Named Rules
**The Grout Not Shadow Rule.** Cartões, listas, painéis e faixas ficam planos, separados por borda de 1px. Sombra é só para camadas que flutuam e para o segmento ativo.

## Shapes

Cantos curtos e geométricos, derivados de `--radius` (8px): 4px (`sm`), 6px (`md`, itens do menu, segmentos), 8px (`lg`, botões, campos, faixas), 12px (`xl`, cartões, lista de conversas, diálogo). O azulejo tem canto de 3px (4px no logo, 5px como avatar) e um anel fino de 1px (`black/10`, `white/15` no escuro). Pílulas (`full`) ficam para selos, contagens e o separador de eventos na conversa. Balões de mensagem usam 16px com o canto do lado de quem fala reduzido para 2px, apontando para o autor. Cliente: branco com borda; assessor: `accent` sem borda, com o azulejo do assistente ao lado; pessoa da equipe: `warning-soft` sem borda. Quem assume uma conversa não manda nada automático: a apresentação entra como rascunho no campo de mensagem. Elementos "a criar" ou indisponíveis (novo assistente, mídia não aberta) usam borda tracejada.

## Components

### Buttons
Firmes e compactos, em peso 600 e 14px.
- **Shape:** cantos levemente arredondados (8px), altura de 44px (36px no `sm`, 48px no `lg`, ícone 44x44).
- **Primary:** cobalto cheio com texto branco, 16px de padding lateral; hover a 90%.
- **Outline:** branco com borda `input`; hover em `accent`. **Outline-primary:** borda e texto cobalto, para a segunda ação de peso ("Transferir"). **Outline-destructive:** borda `danger` a 40% e texto `danger`, hover `danger-soft`, para desfazer algo (desconectar, desativar) sem o peso do botão vermelho cheio. **Destructive:** vermelho cheio, só para confirmar exclusão. **Ghost** e **Link** para ações leves.
- **Hover / Focus:** transição de cor; foco com anel de 3px em `ring` a 50%.
- **Disabled:** o botão principal desabilitado vira cinza legível (`muted` com `muted-foreground`, opacidade total), nunca um cobalto lavado. Os demais ficam a 70%.
- **Loading:** o botão fica desabilitado com `aria-busy`, troca o ícone por um spinner, mantém o texto e a cor (opacidade 85%).

### Chips (selos)
- **Style:** pílula, 12px em 600, `2px 10px` de padding, cor forte sobre fundo suave do mesmo estado. Variantes: `brand` (assessor), `warning` (com uma pessoa, rascunho), `danger` (na fila, reclamação), `warning`, `info` (origem do transbordo), `neutral`, `outline` (canal) e `default` (cobalto cheio).
- **State:** selos são só leitura; filtros usam o controle segmentado, não selos.

### Cards / Containers
- **Corner Style:** 12px.
- **Background:** `card` sobre o fundo `background`.
- **Shadow Strategy:** nenhuma (ver Elevation & Depth).
- **Border:** 1px `border`.
- **Internal Padding:** 20px.
- **Faixa de KPIs:** um único cartão com borda, dividido em três colunas a partir de `sm` por réguas de 1px (`divide-x`; empilhado com `divide-y` no celular). Cada coluna tem `16px 20px` de padding, rótulo 14px secundário, número em display 1.5rem e variação em texto neutro com seta. Nunca três cartões soltos.
- **Faixa "Precisa de atenção":** `warning-soft` com borda `warning` a 40%, canto 8px, título 14px em `warning` com ícone, linhas divididas e um link de ação por linha. Some quando não há pendência. A barra de publicação do Assessor segue o mesmo tratamento.

### Inputs / Fields
- **Style:** fundo `card`, borda `input`, canto 8px, altura 44px, padding lateral 12px, texto 14px.
- **Focus:** borda vira `ring` e ganha anel de 3px em `ring` a 30%.
- **Error / Disabled:** inválido com borda `destructive` e anel a 20%; desabilitado a 50% com cursor proibido.

### Navigation
- **Menu lateral:** bloco `sidebar`, logo (azulejo de 30px e "AssessorIA" em display branco), cartão da empresa, grupos com rótulo 12px/600 em `sidebar-muted`. Itens de 44px, canto 6px, 14px/500 em `sidebar-foreground`; hover `sidebar-accent` a 60% com texto branco; ativo em `sidebar-accent`, texto branco 600 e ícone em ocre. Contagem em pílula ocre à direita. Foco com anel de 2px ocre.
- **Celular:** gaveta de 256px sobre fundo `slate-950` a 50%, cabeçalho branco fixo com borda inferior.
- **Abas de período:** texto 14px, borda inferior de 2px cobalto na ativa.
- **Filtro segmentado:** trilho `muted` com 4px de padding, opções de 44px no toque e 36px a partir de `sm`, a ativa em branco com `shadow-sm` e peso 600; contagem da fila em pílula `danger` sólida, demais contagens em `secondary`. Uma linha só, rolando na horizontal no celular, com a borda direita esmaecida. É o mesmo controle nos filtros de Conversas e nas bases do Conhecimento (com o azulejo da base em cada opção).

### Lista de conversas
Itens com 12px/16px de padding e borda inferior; selecionado em `accent`. Na fila, a linha de baixo vira o motivo em `danger` e o tempo de espera aparece em display `danger` à direita, crescendo a partir de 10 minutos.

### Azulejo (componente assinatura)
Um SVG de 20x20 com quatro células 10x10. Cada azulejo usa um módulo só (quarto de círculo, triângulo, meia faixa ou arco), em duas das três cores (`tile-cobalt`, `tile-ochre`, `tile-ink`) sobre `tile-ground`, com as células girando em múltiplos de 90°. O desenho sai de um hash FNV-1a do nome; o sufixo de versão ("Vendas v3") é ignorado, então o mesmo assistente tem sempre o mesmo azulejo. Tamanhos em uso: 28px como avatar ao lado dos balões do assessor, 16px nas abas de base, 18px no diagrama e na tabela do Painel, 30px no logo. É `aria-hidden` e sempre aparece ao lado do nome.

**The Same Name, Same Tile Rule.** Todo lugar que mostra um assistente ou uma base mostra o seu azulejo ao lado do nome, gerado pelo `Tile` a partir do nome. Nunca desenhe um azulejo à mão nem use um ícone genérico no lugar.

### Parede de azulejos
`TileWall`: um painel de 8x14 células com um módulo só, repetido. O cobalto domina (3 em 8 células), ocre (2 em 8) e tinta (1 em 8) pontuam, e cerca de um quarto das células fica vazio para respirar; cor e rotação variam por célula a partir da semente. Aparece só quando ninguém está na fila: preenche o espaço que sobra debaixo da lista de Conversas no desktop, sob a frase "Ninguém na fila. Tudo em dia.", com 80% de opacidade e uma máscara que some em degradê no topo (transparente até 40%), e desaparece quando a lista enche a coluna ou alguém entra na fila. É `aria-hidden` e não leva conteúdo.

**The Wall Fills Leftovers Rule.** A parede de azulejos é o sinal de "tudo em dia": só aparece com a fila vazia e só ocupa espaço que sobrou numa coluna de trabalho, sempre com o topo esmaecido; nunca fica atrás de texto nem empurra conteúdo para baixo.

### Diagrama do assessor
Fluxo vertical regras → recepção → assistentes, com blocos brancos de canto 8px ligados por traços de 1px. Os grupos (assistentes, "quando não resolve") não são painéis recuados: separam-se por uma borda superior de 1px e um subtítulo, com 16px de respiro; cartão de assistente com azulejo de 18px, selo de estado ("Em edição" `warning`, "Novo" `info`) e "Novo assistente" em borda tracejada.

### Balões de mensagem
Cliente: branco com borda, canto inferior esquerdo de 2px. Assessor: `accent` sem borda, canto inferior direito de 2px, com o azulejo do assistente de 28px ao lado como avatar. Pessoa da equipe: `warning-soft` (ocre) sem borda, canto inferior direito de 2px; nunca cobalto. Eventos do sistema: pílula `secondary` centralizada.

### Movimento
Conteúdo que chega entra com `reveal` (240ms, ease-out, sobe 4px); skeletons brilham com `shimmer` (1.6s). Entre páginas, a antiga sai em 120ms e a nova entra em 220ms com 60ms de atraso, subindo 8px; o menu lateral não se move. Com `prefers-reduced-motion`, tudo vira instantâneo.

## Do's and Don'ts

### Do:
- **Do** usar cobalto (`primary`, `accent`) para a marca e para tudo que o assessor faz, e ocre (`warning`, `tile-ochre`) para a pessoa da equipe que está atendendo.
- **Do** mostrar o azulejo do assistente ou da base ao lado do nome sempre que eles aparecem, com o componente `Tile`.
- **Do** escrever títulos de página e números de destaque em `font-display` (Archivo a 118%, peso 600).
- **Do** manter botões, campos e itens de menu com 44px de altura.
- **Do** separar superfícies com borda de 1px em `border` e cantos de 8-12px.
- **Do** usar o par forte-sobre-suave (`warning` sobre `warning-soft`, etc.) para todo estado, com o texto sempre na cor forte.
- **Do** dar legenda, valor no hover/foco e tabela a todo gráfico que use a série ocre.

### Don't:
- **Don't** voltar ao admin cinza com um acento teal: a marca é cobalto e ocre.
- **Don't** usar uma segunda família tipográfica; a hierarquia vem da largura do Archivo.
- **Don't** pôr sombra em cartões, listas ou faixas; sombra é só para camadas flutuantes.
- **Don't** usar ocre vivo (`tile-ochre`, `sidebar-primary`) como texto ou fundo no conteúdo; fora do menu e dos azulejos, use `warning`.
- **Don't** mostrar o botão principal desabilitado como cobalto lavado; ele fica `muted`.
- **Don't** colorir a variação dos KPIs com verde ou vermelho, nem separar os KPIs em cartões soltos.
- **Don't** introduzir violeta, laranja ou outra cor fora do azulejo, nem nos gráficos.
- **Don't** usar o azulejo como decoração solta ou sem o nome ao lado.

## Fluxos de atendimento (decisões de interface)
- **Conversa sua:** a ação principal é "Transferir" (fila ou colega), no pé da tela no celular e no cabeçalho no desktop. "Devolver ao assessor" é secundária e neutra (contorno cinza, nunca cobalto). Ao tocar, a faixa da conversa vira "Devolvendo ao assessor em 8 s · Desfazer", o botão trava e o foco vai para Desfazer; trocar de conversa cancela. O pedido só sai no fim da contagem, porque o assessor volta a falar com o cliente na hora.
- **Transferir:** sem motivo marcado de saída, e o botão só libera depois de escolher. De pessoa para pessoa mostra só os motivos que fazem sentido e diz por que a conversa chegou até você. "Avisar o cliente" começa desmarcado e mostra o texto que vai ao cliente. No celular abre como gaveta de baixo com o rodapé preso; ao fechar, o foco volta ao botão que abriu.
- **Painel:** primeiro "está indo bem?" (Agora e a faixa de KPIs), depois "Precisa de atenção" (ordenada pelo que mais afeta o cliente, 3 itens e "Ver mais"), depois Perguntas sem resposta. No celular os gráficos ficam recolhidos atrás de "Ver gráficos e detalhes". Um botão cheio por tela.
- **Fila e leitor de tela:** uma região `role="status"` anuncia só quem entrou na fila desde a última atualização ("Nova conversa na fila: Larissa Costa, precisa de ação no sistema"); a primeira carga não anuncia nada.
- **Eventos de canal:** "Foi para a fila da equipe" é vermelho (alguém esperando). Ícones de canal ficam em chip neutro (`muted`), fora da paleta de status.
- **Datas:** sempre `dd/mm/aaaa hh:mm` com máscara (`DateTimeInput`), no fuso da empresa, independente do idioma do navegador. Só a data vale como meia-noite ao sair do campo.
