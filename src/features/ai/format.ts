const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const brlSmall = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});
const compact = new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 });
const int = new Intl.NumberFormat("pt-BR");

/**
 * Reais. Valores abaixo de R$ 0,10 ganham três casas, para custo por conversa não virar R$ 0,00.
 * Abaixo de meio milésimo (ainda assim maior que zero), "< R$ 0,001": R$ 0,000 pareceria que não custou nada.
 */
export const formatBRL = (value: number) => {
  const abs = Math.abs(value);
  if (abs > 0 && abs < 0.0005) return `${value < 0 ? "-" : ""}< ${brlSmall.format(0.001)}`;
  return (abs > 0 && abs < 0.1 ? brlSmall : brl).format(value);
};
/** Parte de um total em %. Com valor maior que zero mas abaixo de 1%, "<1%" (e não 0%). */
export const formatShare = (part: number, total: number) => {
  if (part <= 0 || total <= 0) return "0%";
  const pct = (part / total) * 100;
  return pct < 1 ? "<1%" : `${Math.round(pct)}%`;
};
/** "1 chamada", "47 chamadas". */
export const formatCalls = (count: number) => `${int.format(count)} ${count === 1 ? "chamada" : "chamadas"}`;
export const formatTokens = (value: number) => compact.format(value);
export const formatCount = (value: number) => int.format(value);
/** Segundos de áudio em minutos: "12 min", "1.240 min"; abaixo de um minuto, "40 s". */
export const formatMinutes = (seconds: number) =>
  seconds < 60 ? `${int.format(seconds)} s` : `${int.format(Math.round(seconds / 60))} min`;
