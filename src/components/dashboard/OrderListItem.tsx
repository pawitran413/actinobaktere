import type { ReactNode } from "react";
import type { Order } from "../../types";
import { useUI } from "../../context/uiContext";
import { formatDate, formatRupiah } from "../../lib/format";
import { WorkChip } from "../ui/Chip";

/** Compact order row used in the dashboard lists. */
export function OrderListItem({
  order,
  extra,
}: {
  order: Order;
  extra?: ReactNode;
}) {
  const { openDetail } = useUI();
  return (
    <div className="li">
      <div>
        <b>{order.name}</b>
        <br />
        <small>
          {order.svc.join(", ")} · {formatRupiah(order.price)}
          <br />
          Due {formatDate(order.dl)} {extra}
        </small>
      </div>
      <div style={{ textAlign: "right" }}>
        <WorkChip order={order} />
        <br />
        <button className="btn sm s" onClick={() => openDetail(order.id)}>
          Open
        </button>
      </div>
    </div>
  );
}
