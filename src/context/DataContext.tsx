import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { DataState, Order, Payment } from "../types";
import { empty, migrate } from "../data";
import { norm } from "../utils";

const KEY = "actinobaktere_data_v1";

interface DataContextValue {
  state: DataState;
  commit: (next: DataState) => boolean;
  paidRec: (o: Order) => Payment | undefined;
  recv: (o: Order) => number;
  cnt: (o: Order) => number;
  ctype: (o: Order) => "New" | "Repeat";
  mism: (o: Order) => boolean;
  livePay: () => Payment[];
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DataState>(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!s || !s.orders) return empty();
      return migrate(s);
    } catch {
      return empty();
    }
  });

  const commit = (next: DataState): boolean => {
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      setState(next);
      return true;
    } catch {
      return false;
    }
  };

  const paidRec = (o: Order) =>
    state.payments.find((p) => p.oid === o.id && !p.void);
  const recv = (o: Order) => paidRec(o)?.amt ?? 0;
  const cnt = (o: Order) =>
    state.orders.filter((x) => norm(x.wa) === norm(o.wa)).length;
  const ctype = (o: Order): "New" | "Repeat" => (cnt(o) > 1 ? "Repeat" : "New");
  const mism = (o: Order) =>
    state.orders.some(
      (x) =>
        norm(x.wa) === norm(o.wa) &&
        x.name.trim().toLowerCase() !== o.name.trim().toLowerCase(),
    );
  const livePay = () => state.payments.filter((p) => !p.void);

  return (
    <DataContext.Provider
      value={{ state, commit, paidRec, recv, cnt, ctype, mism, livePay }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}
