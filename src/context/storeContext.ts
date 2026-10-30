import { createContext, useContext } from "react";
import type { AppData, OrderInput, WorkStatus } from "../types";

export interface Store {
  data: AppData;
  /** Create (id = null) or update an order. Resolves to false if it could not be saved. */
  saveOrder: (id: number | null, v: OrderInput) => Promise<boolean>;
  deleteOrder: (id: number) => Promise<boolean>;
  setWorkStatus: (id: number, ws: WorkStatus) => Promise<boolean>;
  addRevision: (
    id: number,
    date: string,
    newDeadline: string,
    resetStatus: boolean,
  ) => Promise<boolean>;
  toggleService: (index: number) => Promise<boolean>;
  addService: (name: string) => Promise<boolean>;
  resetAll: () => Promise<boolean>;
}

export const StoreContext = createContext<Store | null>(null);

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
