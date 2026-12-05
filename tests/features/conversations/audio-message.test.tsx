import "@test/mock-api";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "@jest/globals";

import ConversationsPage from "@/app/(app)/conversas/page";
import {
  AUDIO_HELP,
  AUDIO_NOT_TRANSCRIBED,
  MessageBubble,
  formatDuration,
} from "@/features/conversations/components/message-bubble";
import { messageSchema, type Message } from "@/features/conversations/types";
import { renderApp } from "@test/render";

const audio = (overrides: Partial<NonNullable<Message["media"]>> = {}, text = "Quero trocar o tamanho"): Message => ({
  id: "m_audio",
  author: "customer",
  text,
  createdAt: "2026-12-05T12:00:00.000Z",
  authorName: null,
  agentLabel: null,
  media: { kind: "audio", sizeBytes: 9_600, durationSeconds: 42, transcribed: true, ...overrides },
});

describe("áudio do cliente na conversa", () => {
  it("mostra a duração e a transcrição automática, sem player", () => {
    const { container } = render(<MessageBubble message={audio()} />);

    expect(screen.getByText("Áudio · 0:42")).toBeInTheDocument();
    expect(screen.getByText("· Transcrição automática")).toBeInTheDocument();
    expect(screen.getByText("Quero trocar o tamanho")).toBeInTheDocument();
    // O áudio foi descartado: nada para tocar nem baixar, e a explicação vai junto.
    expect(container.querySelector("audio, video, a, button, img")).toBeNull();
    expect(screen.getByTitle(AUDIO_HELP)).toBeInTheDocument();
    expect(screen.getByText(AUDIO_HELP)).toHaveClass("sr-only");
  });

  it("sem transcrição, avisa que o cliente recebeu o pedido para escrever", () => {
    const marker = "[o cliente enviou um áudio, que não pôde ser transcrito]";
    render(<MessageBubble message={audio({ transcribed: false, durationSeconds: null }, marker)} />);

    expect(screen.getByText("Áudio")).toBeInTheDocument();
    expect(screen.getByText(AUDIO_NOT_TRANSCRIBED)).toBeInTheDocument();
    expect(screen.queryByText("· Transcrição automática")).not.toBeInTheDocument();
    expect(screen.queryByText(marker)).not.toBeInTheDocument();
  });

  it("formata a duração em minutos e segundos", () => {
    expect([0, 9, 42, 60, 180].map(formatDuration)).toEqual(["0:00", "0:09", "0:42", "1:00", "3:00"]);
  });

  it("aparece na conversa da Larissa", async () => {
    const { user } = await renderApp(<ConversationsPage />, { as: "carlos" });

    await user.click(await screen.findByRole("button", { name: /Larissa Costa/ }));
    const thread = await screen.findByRole("log", { name: "Mensagens" });
    expect(await within(thread).findByText("Áudio · 0:03")).toBeInTheDocument();
    expect(within(thread).getByText("Tudo bem, obrigada!")).toBeInTheDocument();
  });

  it("o contrato traz a duração e se foi transcrito", () => {
    expect(messageSchema.parse(audio()).media).toEqual({
      kind: "audio",
      sizeBytes: 9_600,
      durationSeconds: 42,
      transcribed: true,
    });
    expect(messageSchema.safeParse(audio({ durationSeconds: -1 })).success).toBe(false);
  });
});
