import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Preferências de aviso desta pessoa neste navegador. Ficam no localStorage, porque a permissão de
 * notificação também é do navegador. Os avisos na tela (toast) e o número no menu são sempre ligados.
 */
type AlertsPrefs = {
  /** Notificação do sistema quando a aba do AssessorIA não está à vista. */
  desktop: boolean;
  sound: boolean;
  setDesktop: (on: boolean) => void;
  setSound: (on: boolean) => void;
};

export const useAlertsPrefs = create<AlertsPrefs>()(
  persist(
    (set) => ({
      desktop: false,
      sound: false,
      setDesktop: (desktop) => set({ desktop }),
      setSound: (sound) => set({ sound }),
    }),
    { name: "assessoria.alerts" },
  ),
);
