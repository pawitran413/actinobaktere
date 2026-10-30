export type WorkStatus =
  | "New Order"
  | "In Progress"
  | "Awaiting Revision"
  | "Sent to Customer"
  | "Completed";

export type PayStatus = "Paid" | "Unpaid";
export type CustomerType = "New" | "Repeat";
export type DeadlineState = "" | "Overdue" | "Due today" | "Due tomorrow";
export type Page = "dash" | "trk" | "rep" | "set";

export interface Revision {
  id: number;
  date: string;
  dl: string;
  prevDl: string;
}

export interface Order {
  id: number;
  name: string;
  wa: string;
  svc: string[];
  price: number;
  /** order date (YYYY-MM-DD) */
  od: string;
  /** deadline (YYYY-MM-DD) */
  dl: string;
  pay: PayStatus;
  /** payment date (YYYY-MM-DD) */
  pd: string;
  ws: WorkStatus;
  appr: boolean;
  revs: Revision[];
}

/** Order fields the user edits in the form (no id / revisions). */
export type OrderInput = Omit<Order, "id" | "revs">;

export interface Payment {
  id: number;
  oid: number;
  amt: number;
  date: string;
  void: boolean;
  voidAt?: string;
}

export interface Service {
  n: string;
  active: boolean;
}

export interface AppData {
  orders: Order[];
  payments: Payment[];
  services: Service[];
  nid: number;
  pid: number;
}

export type OrderSortKey = "od" | "dl" | "price" | "name";

export interface OrderFilters {
  searchQuery: string;
  dateFrom: string;
  dateTo: string;
  paymentStatus: "" | PayStatus;
  workStatus: "" | WorkStatus;
  customerType: "" | CustomerType;
  sortBy: OrderSortKey;
  sortDirection: 1 | -1;
}

export type ReportMode = "month" | "year" | "range";

export interface ReportPeriod {
  mode: ReportMode;
  /** Selected month (YYYY-MM), used when mode is 'month'. */
  month: string;
  /** Selected year, used when mode is 'year'. */
  year: number;
  /** Range start (YYYY-MM-DD), used when mode is 'range'. */
  from: string;
  /** Range end (YYYY-MM-DD), used when mode is 'range'. */
  to: string;
}
