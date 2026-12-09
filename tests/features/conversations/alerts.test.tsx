import { act, render, renderHook, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";

import { Toaster } from "@/components/ui/sonner";
import { describeAlert, useAttentionAlerts, useTitleCount } from "@/features/conversations/alerts";
import { useAlertsPrefs } from "@/features/conversations/alerts-store";
import { useConversationsUi } from "@/features/conversations/store";
import type { Attention, AttentionItem } from "@/features/conversations/types";
import { navigation } from "@test/navigation";

const larissa: AttentionItem = {
  conversationId: "c_larissa",
  contactName: "Larissa Costa",
  channel: "whatsapp",
  kind: "queue",
  since: "2026-12-04T12:00:00.000Z",
  handoff: { origin: "auto", reason: "system_action", requestedBy: null },
};
const rafael: AttentionItem = {
  conversationId: "c_rafael",
  contactName: "Rafael Melo",
  channel: "telegram",
  kind: "assigned",
  since: "2026-12-04T12:01:00.000Z",
  handoff: { origin: "manual", reason: "complaint", requestedBy: "Marina Souza" },
};

const of = (...items: AttentionItem[]): Attention => ({
  queue: items.filter((i) => i.kind === "queue").length,
  awaitingReply: items.filter((i) => i.kind === "awaiting_reply").length,
  assigned: items.filter((i) => i.kind === "assigned").length,
  items,
});

function renderAlerts(initial: Attention | undefined) {
  return renderHook(({ data }: { data: Attention | undefined }) => useAttentionAlerts(data), {
    initialProps: { data: initial },
    wrapper: ({ children }) => (
      <>
        {children}
        <Toaster />
      </>
    ),
  });
}

class FakeNotification {
  static permission: NotificationPermission = "granted";
  static requestPermission = jest.fn(async () => FakeNotification.permission);
  static created: FakeNotification[] = [];
  onclick: (() => void) | null = null;
  close = jest.fn();
  constructor(
    public title: string,
    public options: NotificationOptions,
  ) {
    FakeNotification.created.push(this);
  }
}

function setVisibility(state: DocumentVisibilityState) {
  Object.defineProperty(document, "visibilityState", { value: state, configurable: true });
}

beforeEach(() => {
  navigation.reset();
  useConversationsUi.getState().reset();
  useAlertsPrefs.setState({ desktop: false, sound: false });
  FakeNotification.created = [];
  FakeNotification.permission = "granted";
  setVisibility("visible");
});

afterEach(() => {
  delete (window as { Notification?: unknown }).Notification;
  delete (window as { AudioContext?: unknown }).AudioContext;
});

describe("avisos de transbordo", () => {
  it("descreve quem, por onde e por quê, sem o conteúdo da conversa", () => {
    expect(describeAlert(larissa)).toEqual({
      title: "Nova conversa na fila",
      body: "Larissa Costa · WhatsApp · Precisa de ação no sistema",
    });
    expect(describeAlert(rafael)).toEqual({
      title: "Transferida para você",
      body: "Rafael Melo · Telegram · Reclamação ou insatisfação · por Marina Souza",
    });
    expect(describeAlert({ ...rafael, kind: "awaiting_reply" })).toEqual({
      title: "Aguardando sua resposta",
      body: "Rafael Melo · Telegram",
    });
  });

  it("a primeira leitura não avisa; o que entra depois vira aviso com atalho para a conversa", async () => {
    const user = userEvent.setup({ delay: null });
    const { rerender } = renderAlerts(undefined);
    rerender({ data: of(larissa) });
    expect(screen.queryByText("Nova conversa na fila")).not.toBeInTheDocument();

    rerender({ data: of(larissa, rafael) });
    const toast = (await screen.findByText("Transferida para você")).closest("li")!;
    expect(within(toast).getByText(/Rafael Melo · Telegram/)).toBeInTheDocument();
    expect(screen.queryByText("Nova conversa na fila")).not.toBeInTheDocument();

    await user.click(within(toast).getByRole("button", { name: "Abrir" }));
    expect(navigation.router.push).toHaveBeenCalledWith("/conversas");
    expect(useConversationsUi.getState().selectedId).toBe("c_rafael");

    // Continuar no mesmo estado não avisa de novo.
    navigation.router.push.mockClear();
    rerender({ data: of(larissa, rafael) });
    expect(screen.getAllByText("Transferida para você")).toHaveLength(1);
  });

  it("muitos de uma vez viram um aviso só, com o total", async () => {
    const many = ["a", "b", "c", "d"].map((id) => ({ ...larissa, conversationId: id }));
    const { rerender } = renderAlerts(of());
    rerender({ data: of(...many) });
    expect(await screen.findByText("4 conversas precisam de você")).toBeInTheDocument();
    expect(screen.queryByText("Nova conversa na fila")).not.toBeInTheDocument();
  });

  it("com a aba escondida, manda a notificação do sistema e toca o som, se a pessoa ligou", async () => {
    Object.assign(window, { Notification: FakeNotification });
    const oscillators: string[] = [];
    class FakeAudio {
      currentTime = 0;
      destination = {};
      createOscillator() {
        return {
          frequency: { value: 0 },
          connect: (node: unknown) => node,
          start: () => oscillators.push("start"),
          stop: jest.fn(),
        };
      }
      createGain() {
        return {
          gain: { setValueAtTime: jest.fn(), exponentialRampToValueAtTime: jest.fn() },
          connect: (node: unknown) => node,
        };
      }
      close = jest.fn(async () => undefined);
    }
    Object.assign(window, { AudioContext: FakeAudio });
    useAlertsPrefs.setState({ desktop: true, sound: true });
    setVisibility("hidden");

    const { rerender } = renderAlerts(of());
    rerender({ data: of(larissa) });
    expect(oscillators).toEqual(["start", "start"]);
    expect(FakeNotification.created).toHaveLength(1);
    const [notification] = FakeNotification.created;
    expect(notification.title).toBe("Nova conversa na fila");
    expect(notification.options).toEqual({
      body: "Larissa Costa · WhatsApp · Precisa de ação no sistema",
      tag: "c_larissa:queue",
    });

    const focus = jest.spyOn(window, "focus").mockImplementation(() => undefined);
    act(() => notification.onclick?.());
    expect(focus).toHaveBeenCalled();
    expect(useConversationsUi.getState().selectedId).toBe("c_larissa");
    expect(notification.close).toHaveBeenCalled();
  });

  it("sem permissão do navegador, ou com a aba à vista, fica só o aviso na tela", async () => {
    Object.assign(window, { Notification: FakeNotification });
    useAlertsPrefs.setState({ desktop: true });
    FakeNotification.permission = "denied";
    setVisibility("hidden");
    const { rerender } = renderAlerts(of());
    rerender({ data: of(larissa) });
    expect(await screen.findByText("Nova conversa na fila")).toBeInTheDocument();
    expect(FakeNotification.created).toHaveLength(0);

    FakeNotification.permission = "granted";
    setVisibility("visible");
    rerender({ data: of(larissa, rafael) });
    expect(await screen.findByText("Transferida para você")).toBeInTheDocument();
    expect(FakeNotification.created).toHaveLength(0);
  });

  it("põe o número no título da aba e mantém quando a página troca o título", async () => {
    document.head.innerHTML = "<title>Painel · AssessorIA</title>";
    const { rerender, unmount } = renderHook(({ count }) => useTitleCount(count), { initialProps: { count: 2 } });
    expect(document.title).toBe("(2) Painel · AssessorIA");

    document.title = "Conversas · AssessorIA"; // navegação do Next
    await waitFor(() => expect(document.title).toBe("(2) Conversas · AssessorIA"));

    rerender({ count: 0 });
    expect(document.title).toBe("Conversas · AssessorIA");
    rerender({ count: 1 });
    unmount();
    expect(document.title).toBe("Conversas · AssessorIA");
  });
});

describe("menu de avisos", () => {
  it("liga o som e a notificação do navegador, que pede permissão", async () => {
    const { AlertsMenu } = await import("@/features/conversations/components/alerts-menu");
    const user = userEvent.setup({ delay: null });
    const ui = (
      <>
        <AlertsMenu />
        <Toaster />
      </>
    );
    const { unmount } = render(ui);

    // Sem suporte (jsdom puro): a opção aparece desligada.
    await user.click(screen.getByRole("button", { name: /^Avisos/ }));
    expect(screen.getByRole("menuitemcheckbox", { name: /não disponível aqui/ })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await user.click(screen.getByRole("menuitemcheckbox", { name: "Som ao chegar um aviso" }));
    expect(useAlertsPrefs.getState().sound).toBe(true);
    await user.keyboard("{Escape}");
    unmount();

    Object.assign(window, { Notification: FakeNotification });
    render(ui);
    FakeNotification.permission = "default";
    FakeNotification.requestPermission.mockResolvedValueOnce("granted");
    await user.click(screen.getByRole("button", { name: /^Avisos/ }));
    await user.click(screen.getByRole("menuitemcheckbox", { name: "Notificação do navegador" }));
    await waitFor(() => expect(useAlertsPrefs.getState().desktop).toBe(true));
    expect(await screen.findByText(/você recebe um aviso do sistema/)).toBeInTheDocument();

    await user.click(screen.getByRole("menuitemcheckbox", { name: "Notificação do navegador" }));
    expect(useAlertsPrefs.getState().desktop).toBe(false);

    FakeNotification.permission = "denied";
    await user.click(screen.getByRole("menuitemcheckbox", { name: "Notificação do navegador" }));
    expect(await screen.findByText(/O navegador bloqueou as notificações/)).toBeInTheDocument();
    expect(useAlertsPrefs.getState().desktop).toBe(false);
  });
});
