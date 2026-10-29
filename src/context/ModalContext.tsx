import { createContext, useContext } from "react";

export interface ModalActions {
  openView: (id: number) => void;
  openEdit: (id?: number) => void;
  openRevision: (id: number) => void;
  close: () => void;
}

export const ModalContext = createContext<ModalActions | null>(null);

export function useModal() {
  const ctx = useContext(ModalContext);
  if (!ctx)
    throw new Error("useModal must be used within ModalContext.Provider");
  return ctx;
}
