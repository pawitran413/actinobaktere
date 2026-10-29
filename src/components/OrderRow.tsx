import type { Order } from "../types";
import { fd, Rp } from "../utils";
import { WsChip } from "./Chips";
import { useModal } from "../context/ModalContext";

export function OrderRow({
  order,
  extra,
}: {
  order: Order;
  extra?: React.ReactNode;
}) {
  const { openView } = useModal();
  return (
    <div className="li">
      <div>
        <b>{order.name}</b>
        <br />
        <small>
          {order.svc.join(", ")} · {Rp(order.price)}
          <br />
          Due {fd(order.dl)} {extra}
        </small>
      </div>
      <div style={{ textAlign: "right" }}>
        <WsChip order={order} />
        <br />
        <button className="btn sm s" onClick={() => openView(order.id)}>
          Open
        </button>
      </div>
    </div>
  );
}
