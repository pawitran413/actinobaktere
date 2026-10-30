import type {
  AppData,
  CustomerType,
  DeadlineState,
  Order,
  OrderFilters,
  OrderSortKey,
  Payment,
} from "../types";
import { dateFromToday, getYearMonth, normalizePhoneNumber } from "./format";

/** Payments that have not been voided. */
export const getActivePayments = (data: AppData): Payment[] =>
  data.payments.filter((payment) => !payment.void);

export const findActivePayment = (
  data: AppData,
  order: Pick<Order, "id">,
): Payment | undefined =>
  data.payments.find((payment) => payment.oid === order.id && !payment.void);

export const getReceivedAmount = (data: AppData, order: Order) =>
  findActivePayment(data, order)?.amt ?? 0;

/** All orders placed with the same WhatsApp number (including `order`). */
export const getCustomerOrders = (data: AppData, order: Order) =>
  data.orders.filter(
    (other) =>
      normalizePhoneNumber(other.wa) === normalizePhoneNumber(order.wa),
  );

export const getCustomerType = (data: AppData, order: Order): CustomerType =>
  getCustomerOrders(data, order).length > 1 ? "Repeat" : "New";

/** Same WhatsApp number used with a different customer name. */
export const hasNameMismatch = (data: AppData, order: Order) =>
  getCustomerOrders(data, order).some(
    (other) =>
      other.name.trim().toLowerCase() !== order.name.trim().toLowerCase(),
  );

export const getDeadlineState = (order: Order): DeadlineState => {
  if (order.ws === "Completed") return "";
  const today = dateFromToday(0);
  if (order.dl < today) return "Overdue";
  if (order.dl === today) return "Due today";
  if (order.dl === dateFromToday(1)) return "Due tomorrow";
  return "";
};

export const isAwaitingRevision = (order: Pick<Order, "ws">) =>
  order.ws === "Awaiting Revision";

/** Reasons an order cannot be marked Completed yet. */
export function completionBlockers(
  order: Pick<Order, "pay" | "appr">,
): string[] {
  const blockers: string[] = [];
  if (order.pay !== "Paid") blockers.push("Order is not yet Paid.");
  if (!order.appr) blockers.push("Customer has not approved the result.");
  return blockers;
}

/** Sum of active payments grouped by a key derived from the payment date. */
export function sumRevenueBy(
  data: AppData,
  getKey: (paymentDate: string) => string,
): Record<string, number> {
  const totalsByKey: Record<string, number> = {};
  getActivePayments(data).forEach((payment) => {
    const key = getKey(payment.date);
    totalsByKey[key] = (totalsByKey[key] || 0) + payment.amt;
  });
  return totalsByKey;
}

/** Revenue per month, keyed by YYYY-MM. */
export const getMonthlyRevenue = (data: AppData) =>
  sumRevenueBy(data, getYearMonth);

const compareOrders = (first: Order, second: Order, sortBy: OrderSortKey) =>
  first[sortBy] > second[sortBy] ? 1 : first[sortBy] < second[sortBy] ? -1 : 0;

export function filterOrders(data: AppData, filters: OrderFilters): Order[] {
  const searchText = filters.searchQuery.toLowerCase();
  const searchPhone = normalizePhoneNumber(filters.searchQuery);

  const matchingOrders = data.orders.filter(
    (order) =>
      (!searchText ||
        order.name.toLowerCase().includes(searchText) ||
        normalizePhoneNumber(order.wa).includes(searchPhone || "#")) &&
      (!filters.dateFrom || order.od >= filters.dateFrom) &&
      (!filters.dateTo || order.od <= filters.dateTo) &&
      (!filters.paymentStatus || order.pay === filters.paymentStatus) &&
      (!filters.workStatus || order.ws === filters.workStatus) &&
      (!filters.customerType ||
        getCustomerType(data, order) === filters.customerType),
  );

  return matchingOrders.sort(
    (first, second) =>
      compareOrders(first, second, filters.sortBy) * filters.sortDirection,
  );
}
