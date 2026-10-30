import type {
  AppData,
  Order,
  OrderInput,
  Payment,
  Service,
  WorkStatus,
} from "../types";
import { dateFromToday } from "./format";
import { supabase } from "../services/supabase";

/* ---------- row shapes returned by Supabase ---------- */

interface ServiceRow {
  id: number;
  name: string;
  active: boolean;
}

type EmbeddedService = { id: number; name: string };

interface OrderRow {
  id: number;
  customer_name: string;
  wa: string;
  total_price: number;
  order_date: string;
  deadline: string;
  work_status: WorkStatus;
  approved: boolean;
  order_services: { services: EmbeddedService | EmbeddedService[] | null }[];
  order_revisions: {
    id: number;
    revision_date: string;
    new_deadline: string;
    prev_deadline: string;
  }[];
}

interface PaymentRow {
  id: number;
  order_id: number;
  amount: number;
  paid_date: string;
  voided: boolean;
  voided_at: string | null;
}

/* ---------- helpers ---------- */

/** Supabase returns at most 1000 rows per request, so read page by page. */
const PAGE_SIZE = 1000;

async function selectAll<T>(table: string, columns: string): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from(table)
      .select(columns)
      .order("id")
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(error.message);
    const chunk = (data ?? []) as unknown as T[];
    rows.push(...chunk);
    if (chunk.length < PAGE_SIZE) return rows;
  }
}

function assertOk(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

/* ---------- read: database rows -> AppData (same shape the UI already uses) ---------- */

const ORDER_COLUMNS =
  "id, customer_name, wa, total_price, order_date, deadline, work_status, approved, " +
  "order_services(services(id, name)), " +
  "order_revisions(id, revision_date, new_deadline, prev_deadline)";

export async function fetchAppData(): Promise<AppData> {
  const [orderRows, paymentRows, serviceRows] = await Promise.all([
    selectAll<OrderRow>("orders", ORDER_COLUMNS),
    selectAll<PaymentRow>(
      "payments",
      "id, order_id, amount, paid_date, voided, voided_at",
    ),
    selectAll<ServiceRow>("services", "id, name, active"),
  ]);

  const services: Service[] = serviceRows.map((s) => ({
    id: s.id,
    n: s.name,
    active: s.active,
  }));

  const payments: Payment[] = paymentRows.map((p) => ({
    id: p.id,
    oid: p.order_id,
    amt: p.amount,
    date: p.paid_date,
    void: p.voided,
    ...(p.voided_at ? { voidAt: p.voided_at } : {}),
  }));

  // Payment status is derived: an order is Paid when it has a non-voided payment.
  const activePayment = new Map<number, Payment>();
  payments.forEach((p) => {
    if (!p.void) activePayment.set(p.oid, p);
  });

  const orders: Order[] = orderRows.map((r) => {
    const paid = activePayment.get(r.id);
    const svc = r.order_services
      .flatMap((os) =>
        os.services
          ? Array.isArray(os.services)
            ? os.services
            : [os.services]
          : [],
      )
      .sort((a, b) => a.id - b.id)
      .map((s) => s.name);
    const revs = [...r.order_revisions]
      .sort((a, b) => a.id - b.id)
      .map((x) => ({
        id: x.id,
        date: x.revision_date,
        dl: x.new_deadline,
        prevDl: x.prev_deadline,
      }));
    return {
      id: r.id,
      name: r.customer_name,
      wa: r.wa,
      svc,
      price: r.total_price,
      od: r.order_date,
      dl: r.deadline,
      pay: paid ? "Paid" : "Unpaid",
      pd: paid ? paid.date : "",
      ws: r.work_status,
      appr: r.approved,
      revs,
    };
  });

  return { orders, payments, services };
}

/* ---------- write ---------- */

/** Create (id = null) or update an order, its services and its payment in one transaction. */
export async function saveOrder(id: number | null, v: OrderInput) {
  const { error } = await supabase.rpc("save_order", {
    p_id: id,
    p_name: v.name,
    p_wa: v.wa,
    p_services: v.svc,
    p_price: v.price,
    p_order_date: v.od,
    p_deadline: v.dl,
    p_pay: v.pay,
    p_paid_date: v.pay === "Paid" ? v.pd : null,
    p_work_status: v.ws,
    p_approved: v.appr,
    p_today: dateFromToday(0),
  });
  assertOk(error);
}

export async function deleteOrder(id: number) {
  const { error } = await supabase.from("orders").delete().eq("id", id);
  assertOk(error);
}

export async function setWorkStatus(id: number, ws: WorkStatus) {
  const { error } = await supabase
    .from("orders")
    .update({ work_status: ws })
    .eq("id", id);
  assertOk(error);
}

export async function addRevision(
  id: number,
  date: string,
  newDeadline: string,
  resetStatus: boolean,
) {
  const { error } = await supabase.rpc("add_revision", {
    p_order_id: id,
    p_date: date,
    p_new_deadline: newDeadline,
    p_reset_status: resetStatus,
  });
  assertOk(error);
}

export async function setServiceActive(id: number, active: boolean) {
  const { error } = await supabase
    .from("services")
    .update({ active })
    .eq("id", id);
  assertOk(error);
}

export async function addService(name: string) {
  const { error } = await supabase.from("services").insert({ name });
  assertOk(error);
}

/** Deletes every order (payments, revisions and order-services go with them). Services are kept. */
export async function deleteAllOrders() {
  const { error } = await supabase.from("orders").delete().gt("id", 0);
  assertOk(error);
}
