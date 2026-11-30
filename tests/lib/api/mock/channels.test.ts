import { beforeEach, describe, expect, it } from "@jest/globals";

import { twilioCredentialsSchema } from "@/features/channels/types";

import { ApiError } from "@/lib/api/errors";
import {
  connectTelegram,
  disconnect,
  getChannels,
  listEvents,
  resetChannels,
  saveTwilio,
  sendTest,
  validateTelegram,
  verifyWhatsapp,
} from "@/lib/api/mock/channels";

const TOKEN = "123456789:AAH3kAbCdEfGhIjKlMnOpQrStUvWxYz0123";

beforeEach(() => resetChannels());

describe("Telegram", () => {
  it("recusa texto que não é token", () => {
    expect(() => validateTelegram({ token: "meu-bot" })).toThrow(ApiError);
  });

  it("conecta, mascara o token e registra o evento", () => {
    disconnect("telegram");
    const channels = connectTelegram({ token: TOKEN });
    expect(channels.telegram.status).toBe("connected");
    expect(channels.telegram.tokenMasked).toBe("••••••:z0123");
    expect(JSON.stringify(channels)).not.toContain(TOKEN);
    expect(listEvents(1)[0].kind).toBe("connected");
  });

  it("não testa canal desconectado", () => {
    disconnect("telegram");
    expect(() => sendTest("telegram")).toThrow(ApiError);
  });
});

describe("WhatsApp Sandbox", () => {
  it("só conecta depois de verificar que o join chegou", () => {
    disconnect("whatsapp");
    saveTwilio(
      twilioCredentialsSchema.parse({
        accountSid: "AC1234567890abcdef",
        authToken: "0123456789abcdef",
        joinCode: "join mesa-azul",
      }),
    );
    expect(getChannels().whatsapp.status).toBe("setup");
    expect(getChannels().whatsapp.joinCode).toBe("mesa-azul");
    expect(() => verifyWhatsapp()).toThrow(ApiError);
    expect(verifyWhatsapp().whatsapp.status).toBe("connected");
  });

  it("aceita o código colado com ou sem a palavra join", () => {
    const base = { accountSid: "AC1234567890", authToken: "0123456789abcdef" };
    expect(twilioCredentialsSchema.parse({ ...base, joinCode: "Join mesa-azul" }).joinCode).toBe("mesa-azul");
    expect(twilioCredentialsSchema.safeParse({ ...base, joinCode: "mesa azul" }).success).toBe(false);
  });
});

describe("eventos", () => {
  it("trazem os casos de duplicado, assinatura inválida e envio incerto", () => {
    const kinds = listEvents(20).map((e) => e.kind);
    expect(kinds).toEqual(expect.arrayContaining(["duplicate", "invalid_signature", "uncertain_delivery"]));
  });
});
