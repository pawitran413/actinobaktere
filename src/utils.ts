import type { Order } from "./types";

export const pad = (n: number) => String(n).padStart(2, "0");
export const iso = (d: Date) =>
  d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
export const T = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return iso(d);
};
export const Rp = (n: number) => "Rp" + Math.round(n).toLocaleString("en-US");
export const fd = (s: string) =>
  s
    ? new Date(s + "T00:00").toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "-";
export const ym = (d: string) => d.slice(0, 7);

export const norm = (p: string) => {
  let s = String(p).replace(/\D/g, "");
  if (s[0] === "0") s = "62" + s.slice(1);
  else if (s[0] === "8") s = "62" + s;
  return s;
};

export const mlab = (k: string) =>
  MN[k.slice(5, 7) as unknown as number] ?? // fallback
  MN[+k.slice(5, 7) - 1] + " " + k.slice(2, 4);

export const dlState = (o: Order): string => {
  if (o.ws === "Completed") return "";
  const t = T(0);
  return o.dl < t
    ? "Overdue"
    : o.dl === t
      ? "Due today"
      : o.dl === T(1)
        ? "Due tomorrow"
        : "";
};

export const checkDone = (o: Pick<Order, "pay" | "appr" | "ws">): string[] => {
  const e: string[] = [];
  if (o.pay !== "Paid") e.push("Order is not yet Paid.");
  if (!o.appr) e.push("Customer has not approved the result.");
  return e;
};

const MN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
