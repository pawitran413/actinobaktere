export type WorkStatus =
  | "New Order"
  | "In Progress"
  | "Awaiting Revision"
  | "Sent to Customer"
  | "Completed";

export type PaymentStatus = "Paid" | "Unpaid";
export type CustomerType = "New" | "Repeat";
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
  od: string; // order date
  dl: string; // deadline
  pay: PaymentStatus;
  pd: string; // payment date
  ws: WorkStatus;
  appr: boolean;
  revs: Revision[];
}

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

export interface DataState {
  orders: Order[];
  payments: Payment[];
  services: Service[];
  nid: number;
  pid: number;
}

export interface Filters {
  q: string;
  from: string;
  to: string;
  pay: string;
  ws: string;
  ct: string;
  sort: "od" | "dl" | "price" | "name";
  dir: 1 | -1;
}

export interface ReportRange {
  mode: "month" | "year" | "range";
  m: string;
  y: string;
  a: string;
  b: string;
}

export type ModalState =
  | { type: "none" }
  | { type: "view"; orderId: number }
  | { type: "edit"; orderId?: number }
  | { type: "revision"; orderId: number };
