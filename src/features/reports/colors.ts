/**
 * Cores das séries dos gráficos, validadas para daltonismo e contraste.
 * Laranja = trabalho humano em todo o painel. O laranja fica abaixo de 3:1 contra o fundo,
 * por isso todo gráfico com ele tem legenda, valor ao passar o mouse e tabela.
 *
 * Ficam aqui (aplicadas via style) e não como classes do tema, para os gráficos não
 * dependerem do cache de CSS do Turbopack nem de quem mexer no globals.css.
 *
 * `light-dark(claro, escuro)` escolhe pela `color-scheme` do tema. No escuro, azul e roxo ficam
 * mais claros (5,6:1 e 5,3:1 sobre o cartão); o laranja já passa de 6:1 e fica igual.
 */
export const seriesColors = {
  bot: "light-dark(#257de0, #4a93e8)",
  human: "#f47230",
  auto: "light-dark(#6a4ce2, #8f7af0)",
  track: "light-dark(#eef0f3, #1f2937)",
} as const;

export type SeriesColor = keyof typeof seriesColors;

export const fill = (color: SeriesColor) => ({ backgroundColor: seriesColors[color] });
