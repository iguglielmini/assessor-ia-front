import "@test/mock-api";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "@jest/globals";

import ConversationsPage from "@/app/(app)/conversas/page";
import { eventHelp, eventResult, eventTone } from "@/features/channels/constants";
import { channelEventSchema } from "@/features/channels/types";
import { MEDIA_HELP, MessageBubble } from "@/features/conversations/components/message-bubble";
import { messageSchema, type Message } from "@/features/conversations/types";
import { renderApp } from "@test/render";

const MARKER = "[o cliente enviou uma imagem, que não é lida por segurança]";

const media = (kind: "image" | "video" | "document", sizeBytes: number | null = null): Message => ({
  id: "m_midia",
  author: "customer",
  text: MARKER,
  createdAt: "2026-12-05T12:00:00.000Z",
  authorName: null,
  agentLabel: null,
  media: { kind, sizeBytes, durationSeconds: null, transcribed: false },
});

describe("mídia restrita na conversa", () => {
  it.each([
    ["image", "Imagem restrita"],
    ["video", "Arquivo restrito"],
    ["document", "Arquivo restrito"],
  ] as const)("%s aparece como %s, com cadeado e explicação, sem miniatura nem link", (kind, label) => {
    const { container } = render(<MessageBubble message={media(kind, 2048)} />);

    const bubble = screen.getByTitle(MEDIA_HELP);
    expect(bubble).toHaveTextContent(label);
    // A explicação também vai para quem usa leitor de tela.
    expect(within(bubble).getByText(`. ${MEDIA_HELP}`)).toHaveClass("sr-only");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden");
    expect(container.querySelector("img, a, video, iframe")).toBeNull();
    // Nem o marcador técnico aparece: só o rótulo.
    expect(screen.queryByText(MARKER)).not.toBeInTheDocument();
  });

  it("mensagem comum continua com o texto", () => {
    render(<MessageBubble message={{ ...media("image"), text: "Oi", media: null }} />);
    expect(screen.getByText("Oi")).toBeInTheDocument();
    expect(screen.queryByText("Imagem restrita")).not.toBeInTheDocument();
  });

  it("aparece na conversa do Rafael, seguida do aviso de segurança", async () => {
    const { user } = await renderApp(<ConversationsPage />, { as: "carlos" });

    await user.click(await screen.findByRole("button", { name: /Rafael Melo/ }));
    const thread = await screen.findByRole("log", { name: "Mensagens" });
    expect(await within(thread).findByText("Imagem restrita")).toBeInTheDocument();
    expect(within(thread).getByText(/Por segurança, não recebemos fotos nem arquivos/)).toBeInTheDocument();
    expect(within(thread).getByText(/Assessor · Aviso de segurança/)).toBeInTheDocument();
    expect(within(thread).queryByText(MARKER)).not.toBeInTheDocument();
  });

  it("o contrato traz só o tipo e o tamanho", () => {
    expect(messageSchema.parse(media("document")).media).toEqual({
      kind: "document",
      sizeBytes: null,
      durationSeconds: null,
      transcribed: false,
    });
    // O campo é obrigatório (nulo quando não é mídia) e o tipo é fechado.
    const { media: _omitted, ...withoutMedia } = media("image");
    expect(messageSchema.safeParse(withoutMedia).success).toBe(false);
    const valid = { kind: "image", sizeBytes: null, durationSeconds: null, transcribed: false };
    expect(messageSchema.safeParse({ ...media("image"), media: { ...valid, kind: "sticker" } }).success).toBe(false);
    expect(messageSchema.safeParse({ ...media("image"), media: { ...valid, sizeBytes: -1 } }).success).toBe(false);
    expect(messageSchema.safeParse({ ...media("image"), media: { kind: "image", sizeBytes: null } }).success).toBe(
      false,
    );
  });
});

describe("mídia não apagada no Twilio (tela de Canais)", () => {
  it("é um evento que pede atenção, com explicação", () => {
    const event = channelEventSchema.parse({
      id: "ev_1",
      at: "2026-12-05T12:00:00.000Z",
      channel: "whatsapp",
      kind: "media_not_deleted",
      summary: "Mídia no Twilio",
      result: "Não foi apagada da conta do Twilio. Apague pelo Console do Twilio",
    });
    expect(eventTone[event.kind]).toBe("warning");
    expect(eventResult[event.kind]).toBe("Apague no Twilio");
    expect(eventHelp[event.kind]).toMatch(/Console do Twilio/);
  });
});
