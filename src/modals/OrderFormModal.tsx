import { useState } from "react";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { norm, Rp, checkDone, T } from "../utils";
import { WS } from "../constants";
import type { Order, PaymentStatus, WorkStatus } from "../types";

export function OrderFormModal({
  orderId,
  onClose,
}: {
  orderId?: number;
  onClose: () => void;
}) {
  const { state, commit, paidRec } = useData();
  const { toast } = useToast();
  const order = orderId ? state.orders.find((o) => o.id === orderId) : null;

  const [form, setForm] = useState({
    name: order?.name ?? "",
    wa: order?.wa ?? "",
    svc: order?.svc ?? [],
    price: order?.price ?? 0,
    od: order?.od ?? T(0),
    dl: order?.dl ?? "",
    pay: (order?.pay ?? "Unpaid") as PaymentStatus,
    pd: order?.pd ?? "",
    ws: (order?.ws ?? "New Order") as WorkStatus,
    appr: order?.appr ?? false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const serviceNames = Array.from(
    new Set([
      ...state.services.filter((s) => s.active).map((s) => s.n),
      ...form.svc,
    ]),
  );

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  const handleSave = () => {
    const v = {
      name: form.name.trim(),
      wa: form.wa.trim(),
      svc: form.svc,
      price: +form.price,
      od: form.od,
      dl: form.dl,
      pay: form.pay,
      pd: form.pd,
      ws: form.ws,
      appr: form.appr,
    };

    const E: Record<string, string> = {};
    if (!v.name) E.name = "Customer name is required.";
    const nwa = norm(v.wa);
    if (nwa.length < 10 || nwa.length > 15)
      E.wa = "Invalid WhatsApp number (example: 0812 3456 7890).";
    if (!v.svc.length) E.svc = "Choose at least one service.";
    if (!(v.price > 0)) E.price = "Total price must be greater than 0.";
    if (!v.od) E.od = "Order date is required.";
    if (!v.dl) E.dl = "Deadline is required.";
    else if (v.od && v.dl < v.od)
      E.dl = "Deadline cannot be before the order date.";
    if (v.pay === "Paid" && !v.pd)
      E.pd = "Payment date is required for Paid orders.";

    if (v.ws === "Completed" && (!order || order.ws !== "Completed")) {
      const errs = checkDone(v);
      if (errs.length)
        E.ws =
          "Cannot be Completed yet: " +
          errs.join(" ") +
          " Please resolve these first.";
    }

    setErrors(E);
    if (Object.keys(E).length) {
      toast("Please check the fields marked in red", false);
      return;
    }

    const was = order ? paidRec(order) : undefined;
    if (order && v.pay === "Unpaid" && was) {
      if (
        !confirm(
          `This order has a payment record of ${Rp(was.amt)}. Changing to Unpaid will mark that record as voided (kept as history, not counted as revenue). Continue?`,
        )
      )
        return;
    }

    setSubmitting(true);
    const base = { ...state };
    let newOrders = state.orders;
    let newPayments = state.payments;
    let nid = state.nid;
    let pid = state.pid;

    if (order) {
      const updated: Order = { ...order, ...v };
      newOrders = state.orders.map((o) => (o.id === order.id ? updated : o));
      if (was && v.pay === "Unpaid") {
        newPayments = state.payments.map((p) =>
          p.id === was.id ? { ...p, void: true, voidAt: T(0) } : p,
        );
      } else if (was && v.pay === "Paid") {
        newPayments = state.payments.map((p) =>
          p.id === was.id ? { ...p, date: v.pd, amt: v.price } : p,
        );
      } else if (!was && v.pay === "Paid") {
        newPayments = [
          ...state.payments,
          { id: pid, oid: order.id, amt: v.price, date: v.pd, void: false },
        ];
        pid++;
      }
    } else {
      const created: Order = { id: nid, revs: [], ...v };
      newOrders = [...state.orders, created];
      nid++;
      if (v.pay === "Paid") {
        newPayments = [
          ...state.payments,
          { id: pid, oid: created.id, amt: v.price, date: v.pd, void: false },
        ];
        pid++;
      }
    }

    const ok = commit({
      ...base,
      orders: newOrders,
      payments: newPayments,
      nid,
      pid,
    });
    if (!ok) {
      setSubmitting(false);
      toast(
        "Could not save. Your input is still here, please try again.",
        false,
      );
      return;
    }
    toast(order ? "Order updated" : "Order saved");
    onClose();
  };

  return (
    <>
      <h2>{order ? "Edit Order" : "Add Order"}</h2>

      <label>Customer Name</label>
      <input
        id="f_name"
        value={form.name}
        onChange={(e) => set("name", e.target.value)}
        style={{ width: "100%" }}
      />
      <div className="err">{errors.name}</div>

      <label>WhatsApp Number</label>
      <input
        id="f_wa"
        value={form.wa}
        onChange={(e) => set("wa", e.target.value)}
        placeholder="0812 3456 7890"
        style={{ width: "100%" }}
      />
      <div className="err">{errors.wa}</div>

      <label>Services (you can choose more than one)</label>
      {serviceNames.map((n) => (
        <label className="chk" key={n}>
          <input
            type="checkbox"
            name="sv"
            value={n}
            checked={form.svc.includes(n)}
            onChange={(e) =>
              set(
                "svc",
                e.target.checked
                  ? [...form.svc, n]
                  : form.svc.filter((x) => x !== n),
              )
            }
          />{" "}
          {n}
        </label>
      ))}
      <div className="err">{errors.svc}</div>

      <label>Total Price (Rp)</label>
      <input
        id="f_price"
        type="number"
        min={0}
        value={form.price}
        onChange={(e) => set("price", +e.target.value)}
        style={{ width: "100%" }}
      />
      <div className="err">{errors.price}</div>

      <div className="row">
        <div>
          <label>Order Date</label>
          <input
            type="date"
            value={form.od}
            onChange={(e) => set("od", e.target.value)}
          />
          <div className="err">{errors.od}</div>
        </div>
        <div>
          <label>Deadline</label>
          <input
            type="date"
            value={form.dl}
            onChange={(e) => set("dl", e.target.value)}
          />
          <div className="err">{errors.dl}</div>
        </div>
      </div>

      <label>Payment Status</label>
      <select
        value={form.pay}
        onChange={(e) => set("pay", e.target.value as PaymentStatus)}
      >
        <option>Unpaid</option>
        <option>Paid</option>
      </select>

      {form.pay === "Paid" && (
        <div>
          <label>Payment Date (money received)</label>
          <input
            type="date"
            value={form.pd}
            onChange={(e) => set("pd", e.target.value)}
          />
          <div className="err">{errors.pd}</div>
        </div>
      )}

      <label>Work Status</label>
      <select
        value={form.ws}
        onChange={(e) => set("ws", e.target.value as WorkStatus)}
      >
        {WS.map((w) => (
          <option key={w}>{w}</option>
        ))}
      </select>
      <div className="err">{errors.ws}</div>

      <label className="chk">
        <input
          type="checkbox"
          checked={form.appr}
          onChange={(e) => set("appr", e.target.checked)}
        />
        Customer has approved the result
      </label>

      <div className="row" style={{ marginTop: "14px" }}>
        <button className="btn" disabled={submitting} onClick={handleSave}>
          Save
        </button>
        <button className="btn s" onClick={onClose}>
          Cancel
        </button>
      </div>
    </>
  );
}
