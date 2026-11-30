const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const brlSmall = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});
const compact = new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 });
const int = new Intl.NumberFormat("pt-BR");

/** Reais. Valores abaixo de R$ 0,10 ganham três casas, para custo por conversa não virar R$ 0,00. */
export const formatBRL = (value: number) =>
  (Math.abs(value) > 0 && Math.abs(value) < 0.1 ? brlSmall : brl).format(value);
export const formatTokens = (value: number) => compact.format(value);
export const formatCount = (value: number) => int.format(value);
