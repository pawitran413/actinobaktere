import type { Order, PayStatus, WorkStatus } from "../types";
import { completionBlockers } from "./business";
import { normalizePhoneNumber } from "./format";

/** Raw form state: price is kept as a string while typing. */
export interface OrderFormState {
  name: string;
  wa: string;
  svc: string[];
  price: string;
  od: string;
  dl: string;
  pay: PayStatus;
  pd: string;
  ws: WorkStatus;
  appr: boolean;
}

export type OrderFormErrors = Partial<
  Record<"name" | "wa" | "svc" | "price" | "od" | "dl" | "pd" | "ws", string>
>;

export function validateOrder(v: OrderFormState, old?: Order): OrderFormErrors {
  const E: OrderFormErrors = {};
  const price = Number(v.price);
  const phoneLen = normalizePhoneNumber(v.wa).length;

  if (!v.name.trim()) E.name = "Customer name is required.";
  if (phoneLen < 10 || phoneLen > 15)
    E.wa = "Invalid WhatsApp number (example: 0812 3456 7890).";
  if (!v.svc.length) E.svc = "Choose at least one service.";
  if (!(price > 0)) E.price = "Total price must be greater than 0.";
  if (!v.od) E.od = "Order date is required.";
  if (!v.dl) E.dl = "Deadline is required.";
  else if (v.od && v.dl < v.od)
    E.dl = "Deadline cannot be before the order date.";
  if (v.pay === "Paid" && !v.pd)
    E.pd = "Payment date is required for Paid orders.";

  if (v.ws === "Completed" && (!old || old.ws !== "Completed")) {
    const e = completionBlockers(v);
    if (e.length)
      E.ws =
        "Cannot be Completed yet: " +
        e.join(" ") +
        " Please resolve these first.";
  }
  return E;
}
