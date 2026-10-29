import type { Order } from "../types";
import { dlState } from "../utils";

export function Chip({
  children,
  cls,
}: {
  children: React.ReactNode;
  cls: string;
}) {
  return <span className={`chip ${cls}`}>{children}</span>;
}

export function PayChip({ order }: { order: Order }) {
  return order.pay === "Paid" ? (
    <Chip cls="ok">✓ Paid</Chip>
  ) : (
    <Chip cls="bad">● Unpaid</Chip>
  );
}

const WS_CLS: Record<string, string> = {
  Completed: "ok",
  "Awaiting Revision": "warn",
  "Sent to Customer": "info",
  "In Progress": "mut",
  "New Order": "mut",
};

export function WsChip({ order }: { order: Order }) {
  return <Chip cls={WS_CLS[order.ws] ?? ""}>{order.ws}</Chip>;
}

export function DeadlineChip({ order }: { order: Order }) {
  const state = dlState(order);
  if (!state) return null;
  const overdue = order.dl < new Date().toISOString().slice(0, 10);
  return <Chip cls={overdue ? "bad" : "warn"}>{state}</Chip>;
}
