import type { AppData, Order, Payment, ReportPeriod } from "../types";
import { livePayments, paymentOf } from "./business";

export interface ReportData {
  a: string;
  b: string;
  rows: Order[];
  pay: Payment[];
  ords: Order[];
  total: number;
}

export function periodRange(R: ReportPeriod): [string, string] {
  if (R.mode === "month") return [R.m + "-01", R.m + "-31"];
  if (R.mode === "year") return [R.y + "-01-01", R.y + "-12-31"];
  return [R.a || "0000-01-01", R.b || "9999-12-31"];
}

export function buildReport(d: AppData, R: ReportPeriod): ReportData {
  const [a, b] = periodRange(R);
  const inRange = (x?: string) => !!x && x >= a && x <= b;
  const rows = d.orders.filter(
    (o) => inRange(o.od) || inRange(paymentOf(d, o)?.date),
  );
  const pay = livePayments(d).filter((p) => inRange(p.date));
  return {
    a,
    b,
    rows,
    pay,
    ords: d.orders.filter((o) => inRange(o.od)),
    total: pay.reduce((s, p) => s + p.amt, 0),
  };
}

/** Amount received within the report period for one order. */
export function amountInPeriod(d: AppData, o: Order, r: ReportData) {
  const p = paymentOf(d, o);
  return p && p.date >= r.a && p.date <= r.b ? p.amt : 0;
}

export function reportCsvRows(
  d: AppData,
  r: ReportData,
): (string | number)[][] {
  return [
    [
      "Order Date",
      "Customer Name",
      "Services",
      "Total Price",
      "Payment Status",
      "Payment Date",
      "Amount Received",
      "Work Status",
    ],
    ...r.rows.map((o) => [
      o.od,
      o.name,
      o.svc.join("; "),
      o.price,
      o.pay,
      paymentOf(d, o)?.date ?? "",
      amountInPeriod(d, o, r),
      o.ws,
    ]),
  ];
}

export function allOrdersCsvRows(d: AppData): (string | number)[][] {
  return [
    [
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
    ],
    ...d.orders.map((o) => [
      o.od,
      o.name,
      o.wa,
      o.svc.join("; "),
      o.price,
      o.dl,
      o.pay,
      o.pd,
      o.ws,
      o.appr ? "Yes" : "No",
    ]),
  ];
}
