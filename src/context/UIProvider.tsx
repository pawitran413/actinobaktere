import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { UIContext, type ModalState, type ToastState, type UI } from "./uiContext";

export function UIProvider({ children }: { children: ReactNode }) {
  const [modal, setModal] = useState<ModalState>(null);
  const [toastState, setToast] = useState<ToastState | null>(null);
  const timer = useRef<number>(0);

  const toast = useCallback((msg: string, ok = true) => {
    setToast({ msg, ok });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const value: UI = {
    modal,
    toastState,
    toast,
    openDetail: (id) => setModal({ kind: "detail", id }),
    openForm: (id) => setModal({ kind: "form", id }),
    openRevision: (id) => setModal({ kind: "revision", id }),
    closeModal: () => setModal(null),
  };

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}
