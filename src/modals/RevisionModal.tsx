import { useState } from "react";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { fd, T } from "../utils";

export function RevisionModal({
  orderId,
  onBack,
}: {
  orderId: number;
  onBack: (id: number) => void;
}) {
  const { state, commit } = useData();
  const { toast } = useToast();
  const order = state.orders.find((o) => o.id === orderId);
  const [date, setDate] = useState(T(0));
  const [newDl, setNewDl] = useState("");
  const [err, setErr] = useState<{ d?: string; n?: string }>({});

  if (!order) return null;

  const save = () => {
    const E: typeof err = {};
    if (!date) E.d = "Revision date is required.";
    if (!newDl) E.n = "New deadline is required.";
    if (order.revs.some((r) => r.date === date && r.dl === newDl))
      E.n = "A revision with the same date and deadline already exists.";
    setErr(E);
    if (E.d || E.n) return;

    let newWs = order.ws;
    if (
      ["Completed", "Sent to Customer"].includes(order.ws) &&
      confirm(
        `A revision usually means the status goes back to "Awaiting Revision". Change the status now?\n(Cancel = status stays ${order.ws})`,
      )
    ) {
      newWs = "Awaiting Revision";
    }
    const updated = {
      ...order,
      ws: newWs,
      dl: newDl,
      revs: [
        ...order.revs,
        { id: order.revs.length + 1, date, dl: newDl, prevDl: order.dl },
      ],
    };
    commit({
      ...state,
      orders: state.orders.map((o) => (o.id === orderId ? updated : o)),
    });
    toast("Revision saved");
    onBack(orderId);
  };

  return (
    <>
      <h2>Add Revision</h2>
      <p>
        {order.name} · current deadline {fd(order.dl)}
      </p>
      <label>Revision Date</label>
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />
      <div className="err">{err.d}</div>
      <label>New Deadline</label>
      <input
        type="date"
        value={newDl}
        onChange={(e) => setNewDl(e.target.value)}
      />
      <div className="err">{err.n}</div>
      <div className="row" style={{ marginTop: "14px" }}>
        <button className="btn" onClick={save}>
          Save Revision
        </button>
        <button className="btn s" onClick={() => onBack(orderId)}>
          Cancel
        </button>
      </div>
    </>
  );
}
