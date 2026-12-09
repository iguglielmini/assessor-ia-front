import { create } from "zustand";

/** Abaixo de xl o detalhe do documento abre numa gaveta, não ao lado da lista. */
export const COMPACT_QUERY = "(max-width: 1279px)";

export type AddMode = "file" | "text";

/** Estado de tela do Conhecimento. Bases e documentos ficam no cache do TanStack Query. */
type KnowledgeUiState = {
  baseId: string; // "all" ou o id da base
  selectedDocId: string | null;
  dialog: "add" | "base" | null;
  /** No diálogo "Adicionar conhecimento": enviar arquivo ou escrever. */
  addMode: AddMode;
  /** Arquivo solto na área de envio, levado para o diálogo. */
  pendingFile: File | null;

  setBase: (baseId: string) => void;
  selectDoc: (id: string | null) => void;
  openAdd: (mode: AddMode, file?: File) => void;
  setAddMode: (mode: AddMode) => void;
  openNewBase: () => void;
  closeDialog: () => void;
  reset: () => void;
};

const initial = {
  baseId: "all",
  selectedDocId: null,
  dialog: null,
  addMode: "file" as AddMode,
  pendingFile: null,
};

export const useKnowledgeUi = create<KnowledgeUiState>()((set) => ({
  ...initial,
  setBase: (baseId) => set({ baseId, selectedDocId: null }),
  selectDoc: (id) => set({ selectedDocId: id }),
  openAdd: (mode, file) => set({ dialog: "add", addMode: mode, pendingFile: file ?? null }),
  setAddMode: (mode) => set({ addMode: mode }),
  openNewBase: () => set({ dialog: "base" }),
  closeDialog: () => set({ dialog: null, pendingFile: null }),
  reset: () => set(initial),
}));
