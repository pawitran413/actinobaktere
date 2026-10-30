import { useState } from "react";
import { useStore } from "../../context/storeContext";
import { useUI } from "../../context/uiContext";
import { dateFromToday, formatDate } from "../../lib/format";
import { Modal } from "../ui/Modal";

export function RevisionFormModal({ id }: { id: number }) {
  const { data, addRevision } = useStore();
  const { openDetail, toast } = useUI();
  const order = data.orders.find((o) => o.id === id);

  const [date, setDate] = useState(dateFromToday(0));
  const [newDl, setNewDl] = useState("");
  const [errors, setErrors] = useState<{ date?: string; dl?: string }>({});

  if (!order) return null;

  const submit = async () => {
    const e = {
      date: date ? "" : "Revision date is required.",
      dl: newDl ? "" : "New deadline is required.",
    };
    if (!e.dl && order.revs.some((r) => r.date === date && r.dl === newDl))
      e.dl = "A revision with the same date and deadline already exists.";
    setErrors(e);
    if (e.date || e.dl) return;

    const reset =
      ["Completed", "Sent to Customer"].includes(order.ws) &&
      confirm(
        `A revision usually means the status goes back to "Awaiting Revision". Change the status now?\n(Cancel = status stays ${order.ws})`,
      );

    if (await addRevision(id, date, newDl, reset)) {
      toast("Revision saved");
      openDetail(id);
    } else toast("Could not save. Please try again.", false);
  };

  return (
    <Modal onClose={() => openDetail(id)}>
      <h2>Add Revision</h2>
      <p>
        {order.name} · current deadline {formatDate(order.dl)}
      </p>
      <label htmlFor="rev-date">Revision Date</label>
      <input
        id="rev-date"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />
      <div className="err">{errors.date}</div>
      <label htmlFor="rev-dl">New Deadline</label>
      <input
        id="rev-dl"
        type="date"
        value={newDl}
        onChange={(e) => setNewDl(e.target.value)}
      />
      <div className="err">{errors.dl}</div>
      <div className="row" style={{ marginTop: 14 }}>
        <button className="btn" onClick={submit}>
          Save Revision
        </button>
        <button className="btn s" onClick={() => openDetail(id)}>
          Cancel
        </button>
      </div>
    </Modal>
  );
}
