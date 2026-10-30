import type {
  AppData,
  CustomerType,
  DeadlineState,
  Order,
  OrderFilters,
  Payment,
} from "../types";
import { dateOffset, normalizePhone, yearMonth } from "./format";

export const livePayments = (d: AppData): Payment[] =>
  d.payments.filter((p) => !p.void);

export const paymentOf = (
  d: AppData,
  o: Pick<Order, "id">,
): Payment | undefined => d.payments.find((p) => p.oid === o.id && !p.void);

export const receivedAmount = (d: AppData, o: Order) =>
  paymentOf(d, o)?.amt ?? 0;

export const ordersOfCustomer = (d: AppData, o: Order) =>
  d.orders.filter((x) => normalizePhone(x.wa) === normalizePhone(o.wa));

export const customerType = (d: AppData, o: Order): CustomerType =>
  ordersOfCustomer(d, o).length > 1 ? "Repeat" : "New";

/** Same WhatsApp number used with a different customer name. */
export const hasNameMismatch = (d: AppData, o: Order) =>
  d.orders.some(
    (x) =>
      normalizePhone(x.wa) === normalizePhone(o.wa) &&
      x.name.trim().toLowerCase() !== o.name.trim().toLowerCase(),
  );

export const deadlineState = (o: Order): DeadlineState => {
  if (o.ws === "Completed") return "";
  const today = dateOffset(0);
  if (o.dl < today) return "Overdue";
  if (o.dl === today) return "Due today";
  if (o.dl === dateOffset(1)) return "Due tomorrow";
  return "";
};

export const isAwaitingRevision = (o: Pick<Order, "ws">) =>
  o.ws === "Awaiting Revision";

/** Reasons an order cannot be marked Completed yet. */
export function completionBlockers(o: Pick<Order, "pay" | "appr">): string[] {
  const e: string[] = [];
  if (o.pay !== "Paid") e.push("Order is not yet Paid.");
  if (!o.appr) e.push("Customer has not approved the result.");
  return e;
}

/** Sum of live payments grouped by a key derived from the payment date. */
export function revenueBy(
  d: AppData,
  keyFn: (date: string) => string,
): Record<string, number> {
  const m: Record<string, number> = {};
  livePayments(d).forEach((p) => {
    const k = keyFn(p.date);
    m[k] = (m[k] || 0) + p.amt;
  });
  return m;
}

export const monthlyRevenue = (d: AppData) => revenueBy(d, yearMonth);

export function filterOrders(d: AppData, f: OrderFilters): Order[] {
  const q = f.q.toLowerCase();
  const list = d.orders.filter(
    (o) =>
      (!q ||
        o.name.toLowerCase().includes(q) ||
        normalizePhone(o.wa).includes(normalizePhone(f.q) || "#")) &&
      (!f.from || o.od >= f.from) &&
      (!f.to || o.od <= f.to) &&
      (!f.pay || o.pay === f.pay) &&
      (!f.ws || o.ws === f.ws) &&
      (!f.ct || customerType(d, o) === f.ct),
  );
  const k = f.sort;
  return list.sort((a, b) => (a[k] > b[k] ? 1 : a[k] < b[k] ? -1 : 0) * f.dir);
}
