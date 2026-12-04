"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";

import { routes } from "@/config/routes";

import { useAlertsPrefs } from "./alerts-store";
import { attentionLabels, channelLabels, handoffReasonLabels } from "./constants";
import { useConversationsUi } from "./store";
import type { Attention, AttentionItem } from "./types";

/** Acima disso, um aviso só com o total, para não cobrir a tela de toasts. */
const MAX_ALERTS = 3;
const TITLE_PREFIX = /^\(\d+\) /;

const keyOf = (item: AttentionItem) => `${item.conversationId}:${item.kind}`;

/** Texto do aviso: quem, por onde e por quê. Nunca o conteúdo da conversa (LGPD). */
export function describeAlert(item: AttentionItem) {
  const parts = [item.contactName, channelLabels[item.channel]];
  if (item.kind !== "awaiting_reply" && item.handoff) parts.push(handoffReasonLabels[item.handoff.reason]);
  if (item.kind === "assigned" && item.handoff?.requestedBy) parts.push(`por ${item.handoff.requestedBy}`);
  return { title: attentionLabels[item.kind], body: parts.join(" · ") };
}

export function notificationsSupported() {
  return typeof window !== "undefined" && "Notification" in window;
}

/**
 * Avisa quando aparece algo novo para a pessoa: toast na tela, notificação do sistema com a aba
 * escondida (se ela ligou) e um som curto (se ligou). A primeira leitura não avisa: só mostra o número.
 * "Novo" é a conversa entrar num estado (na fila, aguardando resposta, transferida), não cada mensagem.
 */
export function useAttentionAlerts(attention: Attention | undefined) {
  const router = useRouter();
  const seen = useRef<Set<string> | null>(null);

  const open = useCallback(
    (conversationId: string) => {
      const ui = useConversationsUi.getState();
      ui.setFilter("all");
      ui.select(conversationId);
      router.push(routes.conversations);
    },
    [router],
  );

  useEffect(() => {
    if (!attention) return;
    const previous = seen.current;
    seen.current = new Set(attention.items.map(keyOf));
    if (previous === null) return;
    const fresh = attention.items.filter((item) => !previous.has(keyOf(item)));
    if (fresh.length === 0) return;

    const prefs = useAlertsPrefs.getState();
    if (prefs.sound) playChime();
    if (fresh.length > MAX_ALERTS) {
      toast.info(`${fresh.length} conversas precisam de você`, {
        action: { label: "Ver", onClick: () => router.push(routes.conversations) },
      });
    } else {
      for (const item of fresh) {
        const { title, body } = describeAlert(item);
        toast.info(title, {
          id: keyOf(item),
          description: body,
          action: { label: "Abrir", onClick: () => open(item.conversationId) },
        });
      }
    }
    if (prefs.desktop && document.visibilityState === "hidden") showSystemNotifications(fresh, open);
  }, [attention, open, router]);
}

function showSystemNotifications(items: AttentionItem[], open: (id: string) => void) {
  if (!notificationsSupported() || Notification.permission !== "granted") return;
  for (const item of items.slice(0, MAX_ALERTS)) {
    const { title, body } = describeAlert(item);
    // `tag` evita repetir a mesma conversa se o aviso chegar de novo.
    const notification = new Notification(title, { body, tag: keyOf(item) });
    notification.onclick = () => {
      window.focus();
      open(item.conversationId);
      notification.close();
    };
  }
}

/** Dois toques curtos gerados na hora: sem arquivo de áudio para baixar. */
function playChime() {
  try {
    const AudioCtx =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [0, 0.18].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = i === 0 ? 880 : 1175;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + offset + 0.16);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.17);
    });
    setTimeout(() => void ctx.close(), 600);
  } catch {
    // Navegador sem áudio liberado (sem interação na página ainda): fica só o aviso visual.
  }
}

/** "(3) Conversas · AssessorIA": o número no título da aba, que o Next pode trocar a cada navegação. */
export function useTitleCount(count: number) {
  useEffect(() => {
    const apply = () => {
      const base = document.title.replace(TITLE_PREFIX, "");
      const next = count > 0 ? `(${count}) ${base}` : base;
      if (document.title !== next) document.title = next;
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { subtree: true, childList: true, characterData: true });
    return () => {
      observer.disconnect();
      document.title = document.title.replace(TITLE_PREFIX, "");
    };
  }, [count]);
}
