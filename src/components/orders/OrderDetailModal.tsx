import { useStore } from "../../context/storeContext";
import { useUI } from "../../context/uiContext";
import {
  completionBlockers,
  getCustomerType,
  hasNameMismatch,
  isAwaitingRevision,
  getCustomerOrders,
  findActivePayment,
  getReceivedAmount,
} from "../../lib/business";
import { WORK_STATUSES } from "../../lib/constants";
import {
  formatDate,
  normalizePhoneNumber,
  formatRupiah,
} from "../../lib/format";
import type { WorkStatus } from "../../types";
import { Chip, PayChip, WorkChip } from "../ui/Chip";
import { EmptyState } from "../ui/EmptyState";
import { Modal } from "../ui/Modal";

export function OrderDetailModal({ id }: { id: number }) {
  const { data, setWorkStatus, deleteOrder } = useStore();
  const { closeModal, openForm, openRevision, toast } = useUI();
  const order = data.orders.find((o) => o.id === id);
  if (!order) return null;

  const payment = findActivePayment(data, order);
  const history = getCustomerOrders(data, order);
  const ct = getCustomerType(data, order);

  const changeStatus = async (ws: WorkStatus) => {
    if (ws === "Completed") {
      const blockers = completionBlockers(order);
      if (isAwaitingRevision(order))
        blockers.push("There is still a revision waiting.");
      if (blockers.length) {
        alert(
          "Cannot be marked Completed yet:\n• " +
            blockers.join("\n• ") +
            "\n\nPlease resolve these first, then try again.",
        );
        return;
      }
    }
    if (await setWorkStatus(id, ws)) toast("Work status updated");
    else toast("Could not save. Please try again.", false);
  };

  const remove = async () => {
    if (
      !confirm(
        "Delete this order and its payment history? This cannot be undone.",
      )
    )
      return;
    if (await deleteOrder(id)) {
      closeModal();
      toast("Order deleted");
    } else toast("Could not save. Please try again.", false);
  };

  return (
    <Modal onClose={closeModal}>
      <div className="row sp">
        <h2>{order.name}</h2>
        <button className="btn s sm" onClick={closeModal}>
          Close
        </button>
      </div>
      <p>
        {order.wa} · <Chip tone={ct === "Repeat" ? "ok" : "info"}>{ct}</Chip>{" "}
        {hasNameMismatch(data, order) && (
          <Chip tone="warn">⚠ Different name for this number</Chip>
        )}
      </p>

      <div className="li">
        <span>Services</span>
        <b>{order.svc.join(", ")}</b>
      </div>
      <div className="li">
        <span>Total price</span>
        <b>{formatRupiah(order.price)}</b>
      </div>
      <div className="li">
        <span>Order date / deadline</span>
        <b>
          {formatDate(order.od)} / {formatDate(order.dl)}
        </b>
      </div>
      <div className="li">
        <span>Payment</span>
        <span>
          <PayChip order={order} />{" "}
          {payment &&
            `received ${formatRupiah(payment.amt)} on ${formatDate(payment.date)}`}
        </span>
      </div>
      <div className="li">
        <span>Work status</span>
        <select
          aria-label="Work status"
          value={order.ws}
          onChange={(e) => changeStatus(e.target.value as WorkStatus)}
        >
          {WORK_STATUSES.map((w) => (
            <option key={w}>{w}</option>
          ))}
        </select>
      </div>
      <div className="li">
        <span>Customer approval</span>
        <b>{order.appr ? "✓ Approved" : "Not yet"}</b>
      </div>

      <h3 style={{ marginTop: 14 }}>Revision History</h3>
      {order.revs.length ? (
        order.revs.map((r) => (
          <div className="li" key={r.id}>
            <span>Revision {formatDate(r.date)}</span>
            <span>
              Deadline {formatDate(r.prevDl)} → <b>{formatDate(r.dl)}</b>
            </span>
          </div>
        ))
      ) : (
        <EmptyState>No revisions yet.</EmptyState>
      )}

      <h3 style={{ marginTop: 14 }}>Customer History</h3>
      <small>
        {history.length} order{history.length === 1 ? "" : "s"} · amount paid{" "}
        {formatRupiah(
          history.reduce((a, x) => a + getReceivedAmount(data, x), 0),
        )}
      </small>
      {history.map((x) => (
        <div className="li" key={x.id}>
          <span>
            {formatDate(x.od)} · {x.svc.join(", ")}
          </span>
          <WorkChip order={x} />
        </div>
      ))}

      <div className="row" style={{ marginTop: 14 }}>
        <button className="btn" onClick={() => openForm(id)}>
          Edit
        </button>
        <button className="btn s" onClick={() => openRevision(id)}>
          Add Revision
        </button>
        <a
          className="btn s"
          style={{ textDecoration: "none" }}
          target="_blank"
          rel="noopener noreferrer"
          href={`https://wa.me/${normalizePhoneNumber(order.wa)}`}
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
    </Modal>
  );
}
