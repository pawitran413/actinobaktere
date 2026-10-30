import { createContext, useContext } from "react";

export type ModalState =
  | null
  | { kind: "detail"; id: number }
  | { kind: "form"; id?: number }
  | { kind: "revision"; id: number };

export interface ToastState {
  msg: string;
  ok: boolean;
}

export interface UI {
  modal: ModalState;
  toastState: ToastState | null;
  toast: (msg: string, ok?: boolean) => void;
  openDetail: (id: number) => void;
  openForm: (id?: number) => void;
  openRevision: (id: number) => void;
  closeModal: () => void;
}

export const UIContext = createContext<UI | null>(null);

export function useUI(): UI {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used inside <UIProvider>");
  return ctx;
}
