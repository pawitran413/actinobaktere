import { createContext, useContext } from "react";
import type {
  AppData,
  Order,
  OrderInput,
  Payment,
  Service,
  WorkStatus,
} from "../types";

export interface Store {
  data: AppData;
  /** Create (id = null) or update an order. Returns false if it could not be persisted. */
  saveOrder: (id: number | null, v: OrderInput) => boolean;
  deleteOrder: (id: number) => boolean;
  setWorkStatus: (id: number, ws: WorkStatus) => boolean;
  addRevision: (
    id: number,
    date: string,
    newDeadline: string,
    resetStatus: boolean,
  ) => boolean;
  toggleService: (index: number) => void;
  addService: (name: string) => boolean;
  mergeBackup: (
    orders: Order[],
    payments: Payment[],
    services: Service[],
  ) => void;
  resetAll: () => void;
}

export const StoreContext = createContext<Store | null>(null);

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
