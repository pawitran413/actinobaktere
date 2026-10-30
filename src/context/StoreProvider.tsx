import { useState, type ReactNode } from "react";
import { findActivePayment } from "../lib/business";
import { dateFromToday } from "../lib/format";
import { emptyData, loadData, saveData } from "../lib/storage";
import { StoreContext, type Store } from "./storeContext";
import type { AppData, Order } from "../types";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(loadData);

  /** Persist first; only update state when storage succeeded. */
  const commit = (next: AppData) => {
    if (!saveData(next)) return false;
    setData(next);
    return true;
  };

  const saveOrder: Store["saveOrder"] = (id, v) => {
    let { nid, pid } = data;
    const old = id ? data.orders.find((o) => o.id === id) : undefined;
    const order: Order = old ? { ...old, ...v } : { ...v, id: nid++, revs: [] };
    const orders = old
      ? data.orders.map((o) => (o.id === order.id ? order : o))
      : [...data.orders, order];

    const payments = data.payments.map((p) => ({ ...p }));
    const was = findActivePayment({ ...data, payments }, order);
    if (v.pay === "Unpaid" && was) {
      was.void = true;
      was.voidAt = dateFromToday(0);
    }
    if (v.pay === "Paid") {
      if (!was)
        payments.push({
          id: pid++,
          oid: order.id,
          amt: v.price,
          date: v.pd,
          void: false,
        });
      else was.date = v.pd;
    }
    return commit({ ...data, orders, payments, nid, pid });
  };

  const deleteOrder: Store["deleteOrder"] = (id) =>
    commit({
      ...data,
      orders: data.orders.filter((o) => o.id !== id),
      payments: data.payments.filter((p) => p.oid !== id),
    });

  const setWorkStatus: Store["setWorkStatus"] = (id, ws) =>
    commit({
      ...data,
      orders: data.orders.map((o) => (o.id === id ? { ...o, ws } : o)),
    });

  const addRevision: Store["addRevision"] = (
    id,
    date,
    newDeadline,
    resetStatus,
  ) =>
    commit({
      ...data,
      orders: data.orders.map((o) =>
        o.id !== id
          ? o
          : {
              ...o,
              revs: [
                ...o.revs,
                { id: o.revs.length + 1, date, dl: newDeadline, prevDl: o.dl },
              ],
              dl: newDeadline,
              ws: resetStatus ? "Awaiting Revision" : o.ws,
            },
      ),
    });

  const toggleService: Store["toggleService"] = (index) =>
    commit({
      ...data,
      services: data.services.map((s, i) =>
        i === index ? { ...s, active: !s.active } : s,
      ),
    });

  const addService: Store["addService"] = (name) =>
    commit({
      ...data,
      services: [...data.services, { n: name, active: true }],
    });

  const mergeBackup: Store["mergeBackup"] = (orders, payments, services) => {
    const extra = services.filter(
      (s) => !data.services.some((x) => x.n === s.n),
    );
    commit({
      ...data,
      orders: [...data.orders, ...orders],
      payments: [...data.payments, ...payments],
      services: [...data.services, ...extra],
    });
  };

  const resetAll = () => commit(emptyData());

  return (
    <StoreContext.Provider
      value={{
        data,
        saveOrder,
        deleteOrder,
        setWorkStatus,
        addRevision,
        toggleService,
        addService,
        mergeBackup,
        resetAll,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}
