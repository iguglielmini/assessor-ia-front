/**
 * Cores das séries dos gráficos, validadas para daltonismo e contraste.
 * Laranja = trabalho humano em todo o painel. O laranja fica abaixo de 3:1 contra o fundo,
 * por isso todo gráfico com ele tem legenda, valor ao passar o mouse e tabela.
 *
 * Ficam aqui (aplicadas via style) e não como classes do tema, para os gráficos não
 * dependerem do cache de CSS do Turbopack nem de quem mexer no globals.css.
 */
export const seriesColors = {
  bot: "#257de0",
  human: "#f47230",
  auto: "#6a4ce2",
  track: "#eef0f3",
} as const;

export type SeriesColor = keyof typeof seriesColors;

export const fill = (color: SeriesColor) => ({ backgroundColor: seriesColors[color] });
