/**
 * Canais simulados. Imita o que o backend faz: valida credenciais, mascara tudo que é secreto,
 * registra eventos (inclusive os deduplicados e os bloqueados) e simula a verificação do Sandbox.
 */
import type { ChannelEvent, Channels, EventKind, TwilioCredentials } from "@/features/channels/types";
import { TELEGRAM_TOKEN } from "@/features/channels/types";
import type { Channel } from "@/features/conversations/types";

import { ApiError } from "../errors";

const SANDBOX_NUMBER = "+1 415 523 8886";
const WEBHOOK_URL = "https://api.assessoria.app/channels/twilio/aurora-calcados";

const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString();

let seq = 100;
const id = () => `ev_${seq++}`;

type State = {
  channels: Channels;
  events: ChannelEvent[];
  /** Quantas verificações do Sandbox já falharam. A primeira falha, para mostrar a mensagem de ajuda. */
  verifyAttempts: number;
};

function seed(): State {
  return {
    channels: {
      telegram: {
        status: "connected",
        botUsername: "AuroraCalcadosBot",
        botName: "Aurora Calçados",
        tokenMasked: "••••••:AAH3k",
        webhookRegistered: true,
        lastEventAt: ago(2),
        errorMessage: null,
      },
      whatsapp: {
        status: "setup",
        accountSidMasked: "AC••••91f2",
        sandboxNumber: SANDBOX_NUMBER,
        joinCode: "mesa-azul",
        webhookUrl: WEBHOOK_URL,
        joinedNumbers: [],
        lastEventAt: ago(11),
        errorMessage: null,
      },
      internal: { status: "active", lastEventAt: ago(35) },
    },
    events: [
      ev(2, "telegram", "replied", "Mensagem de João Pedro", "Respondida em 3,2 s"),
      ev(2, "telegram", "duplicate", "A mesma mensagem de João Pedro chegou de novo", null),
      ev(9, "whatsapp", "invalid_signature", "Pedido sem assinatura válida do Twilio", null),
      ev(13, "whatsapp", "uncertain_delivery", "Resposta para +55 83 9••••-4410", "Sem confirmação em 30 s"),
      ev(35, "internal", "replied", "Teste de Bianca Lima", "Respondida em 2,1 s"),
      ev(52, "telegram", "received", "Mensagem de Carla Mendes", "Foi para a fila da equipe"),
    ],
    verifyAttempts: 0,
  };
}

function ev(min: number, channel: Channel, kind: EventKind, summary: string, result: string | null): ChannelEvent {
  return { id: id(), at: ago(min), channel, kind, summary, result };
}

let state = seed();

/** Volta ao estado inicial (usado nos testes). */
export function resetChannels() {
  state = seed();
}

const clone = <T>(value: T): T => structuredClone(value);

function log(channel: Channel, kind: EventKind, summary: string, result: string | null = null) {
  state.events.unshift(ev(0, channel, kind, summary, result));
  // Conectar e testar não são mensagens de cliente: "Última mensagem" não muda.
  state.events = state.events.slice(0, 50);
}

export function getChannels() {
  return clone(state.channels);
}

export function listEvents(limit: number) {
  return clone(state.events.slice(0, limit));
}

function botFromToken(token: string) {
  if (!TELEGRAM_TOKEN.test(token.trim())) {
    throw new ApiError(422, {
      code: "invalid_token",
      message: "Esse texto não parece um token do BotFather.",
    });
  }
  // No backend: getMe. Aqui, um token que termina em "x" simula um token revogado.
  if (token.trim().endsWith("x")) {
    throw new ApiError(422, {
      code: "token_rejected",
      message: "O Telegram recusou esse token. Ele pode ter sido trocado no BotFather. Gere um novo com /token.",
    });
  }
  return { botUsername: "AuroraCalcadosBot", botName: "Aurora Calçados" };
}

export function validateTelegram(body: { token: string }) {
  return botFromToken(body.token);
}

export function connectTelegram(body: { token: string }) {
  const bot = botFromToken(body.token);
  const token = body.token.trim();
  state.channels.telegram = {
    status: "connected",
    ...bot,
    tokenMasked: `••••••:${token.slice(-5)}`,
    webhookRegistered: true,
    lastEventAt: null,
    errorMessage: null,
  };
  log("telegram", "connected", `Bot @${bot.botUsername} conectado e webhook registrado`);
  return getChannels();
}

export function saveTwilio(input: TwilioCredentials) {
  // No backend: GET /Accounts/{sid} no Twilio com as credenciais, antes de salvar cifrado.
  if (input.authToken.toLowerCase().includes("errado")) {
    throw new ApiError(422, {
      code: "twilio_auth_failed",
      message: "O Twilio não aceitou essas credenciais. Confira o Account SID e o Auth Token no painel.",
    });
  }
  const w = state.channels.whatsapp;
  state.channels.whatsapp = {
    ...w,
    status: "setup",
    accountSidMasked: `AC••••${input.accountSid.slice(-4)}`,
    joinCode: input.joinCode.toLowerCase(),
    joinedNumbers: [],
    errorMessage: null,
  };
  state.verifyAttempts = 0;
  return getChannels();
}

export function verifyWhatsapp() {
  const w = state.channels.whatsapp;
  if (w.status === "disconnected") throw new ApiError(409, { code: "missing_credentials" });
  state.verifyAttempts += 1;
  if (state.verifyAttempts === 1) {
    throw new ApiError(409, {
      code: "not_joined",
      message:
        "Ainda não chegou nenhuma mensagem do Sandbox. Confira se a URL está colada no Twilio e se o celular enviou o join. Depois verifique de novo.",
    });
  }
  w.status = "connected";
  w.joinedNumbers = ["+55 83 9••••-2231"];
  log("whatsapp", "connected", "Sandbox recebendo mensagens de +55 83 9••••-2231");
  return getChannels();
}

export function sendTest(channel: "telegram" | "whatsapp") {
  const c = state.channels[channel];
  if (c.status !== "connected")
    throw new ApiError(409, {
      code: "not_connected",
      message: "Conecte o canal antes de testar.",
    });
  const sentTo =
    channel === "telegram"
      ? "João Pedro, a última pessoa que falou com o bot"
      : state.channels.whatsapp.joinedNumbers[0];
  log(channel, "test_sent", `Mensagem de teste para ${channel === "telegram" ? "João Pedro" : sentTo}`, "Entregue");
  return { sentTo };
}

export function disconnect(channel: "telegram" | "whatsapp") {
  if (channel === "telegram") {
    // No backend: deleteWebhook no Telegram e apaga o token.
    state.channels.telegram = {
      status: "disconnected",
      botUsername: null,
      botName: null,
      tokenMasked: null,
      webhookRegistered: false,
      lastEventAt: state.channels.telegram.lastEventAt,
      errorMessage: null,
    };
  } else {
    state.channels.whatsapp = {
      ...state.channels.whatsapp,
      status: "disconnected",
      accountSidMasked: null,
      joinCode: null,
      joinedNumbers: [],
      errorMessage: null,
    };
    state.verifyAttempts = 0;
  }
  return getChannels();
}
