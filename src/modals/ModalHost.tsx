import type { ModalState } from "../types";
import { OrderViewModal } from "./OrderViewModal";
import { OrderFormModal } from "./OrderFormModal";
import { RevisionModal } from "./RevisionModal";
import { useModal } from "../context/ModalContext";

export function ModalHost({
  modal,
  setModal,
}: {
  modal: ModalState;
  setModal: (m: ModalState) => void;
}) {
  const { close } = useModal();
  if (modal.type === "none") return null;

  const onOverlay = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) close();
  };

  return (
    <div id="mod" style={{ display: "flex" }} onMouseDown={onOverlay}>
      <div className="box" role="dialog" aria-modal="true">
        {modal.type === "view" && (
          <OrderViewModal
            orderId={modal.orderId}
            onClose={close}
            onEdit={(id) => setModal({ type: "edit", orderId: id })}
            onRevision={(id) => setModal({ type: "revision", orderId: id })}
            onDeleted={close}
          />
        )}
        {modal.type === "edit" && (
          <OrderFormModal orderId={modal.orderId} onClose={close} />
        )}
        {modal.type === "revision" && (
          <RevisionModal
            orderId={modal.orderId}
            onBack={(id) => setModal({ type: "view", orderId: id })}
          />
        )}
      </div>
    </div>
  );
}
