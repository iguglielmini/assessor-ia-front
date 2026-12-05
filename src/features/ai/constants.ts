import type { SeriesColor } from "@/features/reports/colors";

import type { AiModel, ProviderId, StageId, UsagePeriod } from "./types";

export const providerNames: Record<ProviderId, string> = {
  openai: "OpenAI",
  gemini: "Google Gemini",
  anthropic: "Anthropic Claude",
};

/** Onde pegar a chave de cada provedor. */
export const providerKeyHelp: Record<ProviderId, { url: string; placeholder: string }> = {
  openai: { url: "https://platform.openai.com/api-keys", placeholder: "sk-…" },
  gemini: { url: "https://aistudio.google.com/apikey", placeholder: "AIza…" },
  anthropic: { url: "https://console.anthropic.com/settings/keys", placeholder: "sk-ant-…" },
};

/** Mesmas três cores validadas do Painel, uma por provedor, sempre na mesma ordem. */
export const providerColor: Record<ProviderId, SeriesColor> = {
  openai: "bot",
  gemini: "auto",
  anthropic: "human",
};

export const PROVIDERS: ProviderId[] = ["openai", "gemini", "anthropic"];

export const stageInfo: Record<StageId, { label: string; help: string }> = {
  router: {
    label: "Recepção",
    help: "Lê cada mensagem e decide qual assistente chamar. Roda em toda mensagem, então um modelo rápido e barato costuma bastar.",
  },
  specialists: {
    label: "Assistentes",
    help: "Escrevem as respostas para o cliente. A revisão das respostas e a junta de vários assuntos usam este mesmo modelo. É onde a qualidade mais aparece.",
  },
  embeddings: {
    label: "Leitura de documentos",
    help: "Transforma os documentos do Conhecimento em trechos que os assistentes encontram na busca. Trocar exige reprocessar os documentos.",
  },
  ocr: {
    label: "Leitura de imagens",
    help: "Extrai o texto de fotos e PDFs escaneados enviados no Conhecimento.",
  },
  audio: {
    label: "Áudio",
    help: "Transcreve os áudios que os clientes mandam pelo WhatsApp e pelo Telegram (até 3 minutos). O áudio é descartado depois e a transcrição segue como uma mensagem escrita. Cobrado por minuto de áudio.",
  },
};

export const STAGES: StageId[] = ["router", "specialists", "embeddings", "ocr", "audio"];

export const tierLabels: Record<AiModel["tier"], string> = {
  fast: "Rápido e econômico",
  balanced: "Equilibrado",
  best: "Mais preciso",
};

export const periodLabels: Record<UsagePeriod, string> = {
  "7d": "7 dias",
  "30d": "30 dias",
  month: "Este mês",
};
