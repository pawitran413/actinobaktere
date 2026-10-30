import type { AppData, Order, Payment, ReportPeriod } from "../types";
import { findActivePayment, getActivePayments } from "./business";

export const REPORT_COLUMN_HEADERS = [
  "Order Date",
  "Customer Name",
  "Services",
  "Total Price",
  "Payment Status",
  "Payment Date",
  "Amount Received",
  "Work Status",
];

const ALL_ORDERS_COLUMN_HEADERS = [
  "Order Date",
  "Name",
  "WhatsApp",
  "Services",
  "Total Price",
  "Deadline",
  "Payment",
  "Payment Date",
  "Work Status",
  "Approval",
];

export interface ReportData {
  /** First day of the period (YYYY-MM-DD). */
  from: string;
  /** Last day of the period (YYYY-MM-DD). */
  to: string;
  /** Orders whose order date OR payment date falls in the period. */
  transactionOrders: Order[];
  /** Active payments received in the period. */
  payments: Payment[];
  /** Orders created in the period (by order date). */
  ordersInPeriod: Order[];
  /** Total money received in the period. */
  totalReceived: number;
}

export function getPeriodDateRange(period: ReportPeriod): [string, string] {
  if (period.mode === "month")
    return [period.month + "-01", period.month + "-31"];
  if (period.mode === "year")
    return [period.year + "-01-01", period.year + "-12-31"];
  if (period.mode === "all") return ["0000-01-01", "9999-12-31"];
  return [period.from || "0000-01-01", period.to || "9999-12-31"];
}

export function buildReport(data: AppData, period: ReportPeriod): ReportData {
  const [from, to] = getPeriodDateRange(period);
  const isInPeriod = (date?: string) => !!date && date >= from && date <= to;

  const payments = getActivePayments(data).filter((payment) =>
    isInPeriod(payment.date),
  );

  return {
    from,
    to,
    transactionOrders: data.orders.filter(
      (order) =>
        isInPeriod(order.od) ||
        isInPeriod(findActivePayment(data, order)?.date),
    ),
    payments,
    ordersInPeriod: data.orders.filter((order) => isInPeriod(order.od)),
    totalReceived: payments.reduce((sum, payment) => sum + payment.amt, 0),
  };
}

/** Amount received within the report period for one order. */
export function getAmountReceivedInPeriod(
  data: AppData,
  order: Order,
  report: ReportData,
) {
  const payment = findActivePayment(data, order);
  const isReceivedInPeriod =
    payment && payment.date >= report.from && payment.date <= report.to;
  return isReceivedInPeriod ? payment.amt : 0;
}

export function buildReportCsvRows(
  data: AppData,
  report: ReportData,
): (string | number)[][] {
  return [
    REPORT_COLUMN_HEADERS,
    ...report.transactionOrders.map((order) => [
      order.od,
      order.name,
      order.svc.join("; "),
      order.price,
      order.pay,
      findActivePayment(data, order)?.date ?? "",
      getAmountReceivedInPeriod(data, order, report),
      order.ws,
    ]),
  ];
}

export function buildAllOrdersCsvRows(data: AppData): (string | number)[][] {
  return [
    ALL_ORDERS_COLUMN_HEADERS,
    ...data.orders.map((order) => [
      order.od,
      order.name,
      order.wa,
      order.svc.join("; "),
      order.price,
      order.dl,
      order.pay,
      order.pd,
      order.ws,
      order.appr ? "Yes" : "No",
    ]),
  ];
}
