import { useState } from "react";
import type { Order, OrderInput, PayStatus, WorkStatus } from "../../types";
import { useStore } from "../../context/storeContext";
import { useUI } from "../../context/uiContext";
import { findActivePayment } from "../../lib/business";
import { WORK_STATUSES } from "../../lib/constants";
import { dateFromToday, formatRupiah } from "../../lib/format";
import {
  validateOrder,
  type OrderFormErrors,
  type OrderFormState,
} from "../../lib/validation";
import { Modal } from "../ui/Modal";

const blankForm = (): OrderFormState => ({
  name: "",
  wa: "",
  svc: [],
  price: "",
  od: dateFromToday(0),
  dl: "",
  pay: "Unpaid",
  pd: "",
  ws: "New Order",
  appr: false,
});

const fromOrder = (o: Order): OrderFormState => ({
  ...o,
  svc: [...o.svc],
  price: String(o.price),
});

export function OrderFormModal({ id }: { id?: number }) {
  const { data, saveOrder } = useStore();
  const { closeModal, openDetail, toast } = useUI();
  const old = id ? data.orders.find((o) => o.id === id) : undefined;

  const [v, setV] = useState<OrderFormState>(() =>
    old ? fromOrder(old) : blankForm(),
  );
  const [errors, setErrors] = useState<OrderFormErrors>({});
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof OrderFormState>(
    key: K,
    value: OrderFormState[K],
  ) => setV((p) => ({ ...p, [key]: value }));

  // Active services plus any already on this order (so history is never lost when editing).
  const serviceNames = [
    ...new Set([
      ...data.services.filter((s) => s.active).map((s) => s.n),
      ...v.svc,
    ]),
  ];

  const toggleService = (n: string) =>
    set(
      "svc",
      v.svc.includes(n) ? v.svc.filter((x) => x !== n) : [...v.svc, n],
    );

  const cancel = () => (old ? openDetail(old.id) : closeModal());

  const submit = async () => {
    const E = validateOrder(v, old);
    setErrors(E);
    if (Object.keys(E).length)
      return toast("Please check the fields marked in red", false);

    const was = old ? findActivePayment(data, old) : undefined;
    if (
      v.pay === "Unpaid" &&
      was &&
      !confirm(
        `This order has a payment record of ${formatRupiah(was.amt)}. Changing to Unpaid will mark that record as voided (kept as history, not counted as revenue). Continue?`,
      )
    )
      return;

    setSaving(true);
    const input: OrderInput = {
      name: v.name.trim(),
      wa: v.wa.trim(),
      svc: v.svc,
      price: Number(v.price),
      od: v.od,
      dl: v.dl,
      pay: v.pay,
      pd: v.pd,
      ws: v.ws,
      appr: v.appr,
    };
    if (!(await saveOrder(old ? old.id : null, input))) {
      setSaving(false);
      return toast(
        "Could not save. Your input is still here, please try again.",
        false,
      );
    }
    toast(old ? "Order updated" : "Order saved");
    closeModal();
  };

  return (
    <Modal onClose={closeModal}>
      <h2>{old ? "Edit Order" : "Add Order"}</h2>

      <label htmlFor="f_name">Customer Name</label>
      <input
        id="f_name"
        style={{ width: "100%" }}
        value={v.name}
        onChange={(e) => set("name", e.target.value)}
      />
      <div className="err">{errors.name}</div>

      <label htmlFor="f_wa">WhatsApp Number</label>
      <input
        id="f_wa"
        style={{ width: "100%" }}
        placeholder="0812 3456 7890"
        value={v.wa}
        onChange={(e) => set("wa", e.target.value)}
      />
      <div className="err">{errors.wa}</div>

      <label>Services (you can choose more than one)</label>
      {serviceNames.map((n) => (
        <label className="chk" key={n}>
          <input
            type="checkbox"
            checked={v.svc.includes(n)}
            onChange={() => toggleService(n)}
          />{" "}
          {n}
        </label>
      ))}
      <div className="err">{errors.svc}</div>

      <label htmlFor="f_price">Total Price (Rp)</label>
      <input
        id="f_price"
        type="number"
        min={0}
        style={{ width: "100%" }}
        value={v.price}
        onChange={(e) => set("price", e.target.value)}
      />
      <div className="err">{errors.price}</div>

      <div className="row">
        <div>
          <label htmlFor="f_od">Order Date</label>
          <input
            id="f_od"
            type="date"
            value={v.od}
            onChange={(e) => set("od", e.target.value)}
          />
          <div className="err">{errors.od}</div>
        </div>
        <div>
          <label htmlFor="f_dl">Deadline</label>
          <input
            id="f_dl"
            type="date"
            value={v.dl}
            onChange={(e) => set("dl", e.target.value)}
          />
          <div className="err">{errors.dl}</div>
        </div>
      </div>

      <label htmlFor="f_pay">Payment Status</label>
      <select
        id="f_pay"
        value={v.pay}
        onChange={(e) => set("pay", e.target.value as PayStatus)}
      >
        <option>Unpaid</option>
        <option>Paid</option>
      </select>
      {v.pay === "Paid" && (
        <div>
          <label htmlFor="f_pd">Payment Date (money received)</label>
          <input
            id="f_pd"
            type="date"
            value={v.pd}
            onChange={(e) => set("pd", e.target.value)}
          />
          <div className="err">{errors.pd}</div>
        </div>
      )}

      <label htmlFor="f_ws">Work Status</label>
      <select
        id="f_ws"
        value={v.ws}
        onChange={(e) => set("ws", e.target.value as WorkStatus)}
      >
        {WORK_STATUSES.map((w) => (
          <option key={w}>{w}</option>
        ))}
      </select>
      <div className="err">{errors.ws}</div>

      <label className="chk">
        <input
          type="checkbox"
          checked={v.appr}
          onChange={(e) => set("appr", e.target.checked)}
        />{" "}
        Customer has approved the result
      </label>

      <div className="row" style={{ marginTop: 14 }}>
        <button className="btn" disabled={saving} onClick={submit}>
          Save
        </button>
        <button className="btn s" onClick={cancel}>
          Cancel
        </button>
      </div>
    </Modal>
  );
}
