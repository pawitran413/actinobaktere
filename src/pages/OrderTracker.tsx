import { useState } from "react";
import { useData } from "../context/DataContext";
import { useModal } from "../context/ModalContext";
import { norm, fd, Rp, dlState } from "../utils";
import { WS } from "../constants";
import { Chip, PayChip, WsChip } from "../components/Chips";
import { Mascot } from "../components/Mascot";
import type { Filters, Order } from "../types";

export function OrderTracker() {
  const { state, ctype, mism } = useData();
  const { openView, openEdit } = useModal();
  const [F, setF] = useState<Filters>({
    q: "",
    from: "",
    to: "",
    pay: "",
    ws: "",
    ct: "",
    sort: "od",
    dir: -1,
  });

  const filtered: Order[] = state.orders
    .filter((o) => {
      const q = F.q.toLowerCase();
      return (
        (!q ||
          o.name.toLowerCase().includes(q) ||
          norm(o.wa).includes(norm(q) || "#")) &&
        (!F.from || o.od >= F.from) &&
        (!F.to || o.od <= F.to) &&
        (!F.pay || o.pay === F.pay) &&
        (!F.ws || o.ws === F.ws) &&
        (!F.ct || ctype(o) === F.ct)
      );
    })
    .sort((a, b) => {
      const k = F.sort as keyof Order;
      const av = a[k] as any,
        bv = b[k] as any;
      return (av > bv ? 1 : av < bv ? -1 : 0) * F.dir;
    });

  const clear = () =>
    setF({
      q: "",
      from: "",
      to: "",
      pay: "",
      ws: "",
      ct: "",
      sort: "od",
      dir: -1,
    });

  const sel = (label: string, key: keyof Filters, opts: string[]) => (
    <select
      aria-label={label}
      value={F[key] as string}
      onChange={(e) => setF({ ...F, [key]: e.target.value } as any)}
    >
      <option value="">{label}</option>
      {opts.map((x) => (
        <option key={x} value={x}>
          {x}
        </option>
      ))}
    </select>
  );

  return (
    <>
      <div className="row sp" style={{ marginBottom: "12px" }}>
        <h1>Order Tracker</h1>
        <button className="btn" onClick={() => openEdit()}>
          + Add Order
        </button>
      </div>

      <div className="card" style={{ marginBottom: "14px" }}>
        <div className="row">
          <input
            type="search"
            placeholder="Search name / WhatsApp"
            value={F.q}
            onChange={(e) => setF({ ...F, q: e.target.value })}
          />
          <label className="row" style={{ margin: 0 }}>
            From{" "}
            <input
              type="date"
              value={F.from}
              onChange={(e) => setF({ ...F, from: e.target.value })}
            />
          </label>
          <label className="row" style={{ margin: 0 }}>
            To{" "}
            <input
              type="date"
              value={F.to}
              onChange={(e) => setF({ ...F, to: e.target.value })}
            />
          </label>
        </div>
        <div className="row" style={{ marginTop: "8px" }}>
          {sel("Payment Status", "pay", ["Paid", "Unpaid"])}
          {sel("Work Status", "ws", WS)}
          {sel("Customer Type", "ct", ["New", "Repeat"])}
          <select
            aria-label="Sort by"
            value={F.sort}
            onChange={(e) => setF({ ...F, sort: e.target.value as any })}
          >
            <option value="od">Sort: Order date</option>
            <option value="dl">Sort: Deadline</option>
            <option value="price">Sort: Price</option>
            <option value="name">Sort: Name</option>
          </select>
          <button
            className="btn s sm"
            onClick={() => setF({ ...F, dir: (F.dir * -1) as 1 | -1 })}
          >
            {F.dir > 0 ? "↑ Asc" : "↓ Desc"}
          </button>
          <button className="btn s sm" onClick={clear}>
            Clear Filters
          </button>
        </div>
      </div>

      <div className="card">
        <div className="tw">
          <table>
            <thead>
              <tr>
                <th>Order Date</th>
                <th>Customer Name</th>
                <th>Services</th>
                <th>Total Price</th>
                <th>Deadline</th>
                <th>Payment Status</th>
                <th>Work Status</th>
                <th>Customer Type</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length ? (
                filtered.map((o) => {
                  const ct = ctype(o);
                  const state = dlState(o);
                  return (
                    <tr key={o.id}>
                      <td>{fd(o.od)}</td>
                      <td>
                        <b>{o.name}</b>
                        <br />
                        <small>{o.wa}</small>
                        {mism(o) && (
                          <>
                            <br />
                            <Chip cls="warn">⚠ Check name</Chip>
                          </>
                        )}
                      </td>
                      <td>{o.svc.join(", ")}</td>
                      <td>{Rp(o.price)}</td>
                      <td>
                        {fd(o.dl)}
                        {state && (
                          <>
                            <br />
                            <Chip
                              cls={
                                o.dl < new Date().toISOString().slice(0, 10)
                                  ? "bad"
                                  : "warn"
                              }
                            >
                              {state}
                            </Chip>
                          </>
                        )}
                      </td>
                      <td>
                        <PayChip order={o} />
                      </td>
                      <td>
                        <WsChip order={o} />
                      </td>
                      <td>
                        <Chip cls={ct === "Repeat" ? "ok" : "info"}>{ct}</Chip>
                      </td>
                      <td>
                        <button
                          className="btn sm s"
                          onClick={() => openView(o.id)}
                        >
                          Details
                        </button>{" "}
                        <button
                          className="btn sm s"
                          onClick={() => openEdit(o.id)}
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9}>
                    <div className="empty">
                      <Mascot width={70} variant="b" />
                      No matching orders. Try clearing the filters.
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div style={{ marginTop: "8px", color: "var(--mu)" }}>
          {filtered.length} of {state.orders.length} orders
        </div>
      </div>
    </>
  );
}
