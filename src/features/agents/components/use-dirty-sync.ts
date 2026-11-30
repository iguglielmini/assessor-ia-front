"use client";

import { useEffect } from "react";

import { useAgentsUi } from "../store";

/** Avisa a tela quando o editor aberto tem alterações não salvas (para confirmar antes de trocar). */
export function useDirtySync(isDirty: boolean) {
  const setDirty = useAgentsUi((s) => s.setDirty);
  useEffect(() => {
    setDirty(isDirty);
    return () => setDirty(false);
  }, [isDirty, setDirty]);
}
