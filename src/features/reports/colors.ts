/**
 * Cores das séries dos gráficos, validadas para daltonismo e contraste.
 * Só as cores do azulejo: cobalto = o assessor (a cor da marca, a mesma dos selos e balões dele),
 * ocre = trabalho humano, tinta = transbordo automático. O ocre fica abaixo de 3:1 contra o fundo,
 * por isso todo gráfico com ele tem legenda, valor ao passar o mouse e tabela.
 *
 * Ficam aqui (aplicadas via style) e não como classes do tema, para os gráficos não
 * dependerem do cache de CSS do Turbopack nem de quem mexer no globals.css.
 *
 * `light-dark(claro, escuro)` escolhe pela `color-scheme` do tema. No escuro, cobalto e tinta ficam
 * claros sobre o cartão escuro; o ocre fica um pouco mais luminoso.
 */
export const seriesColors = {
  bot: "light-dark(#1e3a9c, #8fa6f0)",
  human: "light-dark(#d9962b, #e8a93a)",
  auto: "light-dark(#131826, #d5dbeb)",
  track: "light-dark(#eef0f3, #1f2937)",
} as const;

export type SeriesColor = keyof typeof seriesColors;

export const fill = (color: SeriesColor) => ({ backgroundColor: seriesColors[color] });
