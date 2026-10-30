import { useUI } from "../../context/uiContext";
import { OrderDetailModal } from "./OrderDetailModal";
import { OrderFormModal } from "./OrderFormModal";
import { RevisionFormModal } from "./RevisionFormModal";

/** Renders whichever order modal is currently open. */
export function ModalHost() {
  const { modal } = useUI();
  if (!modal) return null;
  switch (modal.kind) {
    case "detail":
      return <OrderDetailModal key={`d${modal.id}`} id={modal.id} />;
    case "form":
      return <OrderFormModal key={`f${modal.id ?? "new"}`} id={modal.id} />;
    case "revision":
      return <RevisionFormModal key={`r${modal.id}`} id={modal.id} />;
  }
}
