import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { fd, Rp, norm, checkDone } from "../utils";
import { WS } from "../constants";
import { Chip, PayChip, WsChip } from "../components/Chips";
import type { WorkStatus } from "../types";

interface Props {
  orderId: number;
  onClose: () => void;
  onEdit: (id: number) => void;
  onRevision: (id: number) => void;
  onDeleted: () => void;
}

export function OrderViewModal({
  orderId,
  onClose,
  onEdit,
  onRevision,
  onDeleted,
}: Props) {
  const { state, commit, paidRec, recv, ctype, mism } = useData();
  const { toast } = useToast();
  const order = state.orders.find((x) => x.id === orderId);
  if (!order) return null;

  const pr = paidRec(order);
  const customerOrders = state.orders.filter(
    (x) => norm(x.wa) === norm(order.wa),
  );
  const ct = ctype(order);

  const changeWS = (w: WorkStatus) => {
    if (w === "Completed") {
      const errs = checkDone(order);
      if (order.ws === "Awaiting Revision")
        errs.push("There is still a revision waiting.");
      if (errs.length) {
        alert(
          "Cannot be marked Completed yet:\n• " +
            errs.join("\n• ") +
            "\n\nPlease resolve these first, then try again.",
        );
        return;
      }
    }
    commit({
      ...state,
      orders: state.orders.map((x) =>
        x.id === order.id ? { ...x, ws: w } : x,
      ),
    });
    toast("Work status updated");
  };

  const remove = () => {
    if (
      !confirm(
        "Delete this order and its payment history? This cannot be undone.",
      )
    )
      return;
    commit({
      ...state,
      orders: state.orders.filter((o) => o.id !== order.id),
      payments: state.payments.filter((p) => p.oid !== order.id),
    });
    onDeleted();
    toast("Order deleted");
  };

  return (
    <>
      <div className="row sp">
        <h2>{order.name}</h2>
        <button className="btn s sm" onClick={onClose}>
          Close
        </button>
      </div>
      <p>
        {order.wa} · <Chip cls={ct === "Repeat" ? "ok" : "info"}>{ct}</Chip>{" "}
        {mism(order) && (
          <Chip cls="warn">⚠ Different name for this number</Chip>
        )}
      </p>

      <div className="li">
        <span>Services</span>
        <b>{order.svc.join(", ")}</b>
      </div>
      <div className="li">
        <span>Total price</span>
        <b>{Rp(order.price)}</b>
      </div>
      <div className="li">
        <span>Order date / deadline</span>
        <b>
          {fd(order.od)} / {fd(order.dl)}
        </b>
      </div>
      <div className="li">
        <span>Payment</span>
        <span>
          <PayChip order={order} />{" "}
          {pr ? `received ${Rp(pr.amt)} on ${fd(pr.date)}` : ""}
        </span>
      </div>
      <div className="li">
        <span>Work status</span>
        <select
          value={order.ws}
          onChange={(e) => changeWS(e.target.value as WorkStatus)}
        >
          {WS.map((w) => (
            <option key={w}>{w}</option>
          ))}
        </select>
      </div>
      <div className="li">
        <span>Customer approval</span>
        <b>{order.appr ? "✓ Approved" : "Not yet"}</b>
      </div>

      <h3 style={{ marginTop: "14px" }}>Revision History</h3>
      {order.revs.length ? (
        order.revs.map((r) => (
          <div className="li" key={r.id}>
            <span>Revision {fd(r.date)}</span>
            <span>
              Deadline {fd(r.prevDl)} → <b>{fd(r.dl)}</b>
            </span>
          </div>
        ))
      ) : (
        <div className="empty">No revisions yet.</div>
      )}

      <h3 style={{ marginTop: "14px" }}>Customer History</h3>
      <small>
        {customerOrders.length} order{customerOrders.length === 1 ? "" : "s"} ·
        amount paid {Rp(customerOrders.reduce((a, x) => a + recv(x), 0))}
      </small>
      {customerOrders.map((x) => (
        <div className="li" key={x.id}>
          <span>
            {fd(x.od)} · {x.svc.join(", ")}
          </span>
          <WsChip order={x} />
        </div>
      ))}

      <div className="row" style={{ marginTop: "14px" }}>
        <button className="btn" onClick={() => onEdit(order.id)}>
          Edit
        </button>
        <button className="btn s" onClick={() => onRevision(order.id)}>
          Add Revision
        </button>
        <a
          className="btn s"
          style={{ textDecoration: "none" }}
          target="_blank"
          rel="noopener noreferrer"
          href={`https://wa.me/${norm(order.wa)}`}
        >
          Open WhatsApp
        </a>
        <button className="btn r" onClick={remove}>
          Delete
        </button>
      </div>
      <small style={{ color: "var(--mu)" }}>
        WhatsApp only opens the chat; it does not send any message
        automatically.
      </small>
    </>
  );
}
