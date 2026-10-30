import type { Order } from "../../types";

export type ChipTone = "ok" | "bad" | "warn" | "info" | "mut";

export function Chip({
  tone,
  children,
}: {
  tone: ChipTone;
  children: React.ReactNode;
}) {
  return <span className={`chip ${tone}`}>{children}</span>;
}

export function PayChip({ order }: { order: Order }) {
  return order.pay === "Paid" ? (
    <Chip tone="ok">✓ Paid</Chip>
  ) : (
    <Chip tone="bad">● Unpaid</Chip>
  );
}

const WS_TONE: Record<Order["ws"], ChipTone> = {
  Completed: "ok",
  "Awaiting Revision": "warn",
  "Sent to Customer": "info",
  "In Progress": "mut",
  "New Order": "mut",
};

export function WorkChip({ order }: { order: Order }) {
  return <Chip tone={WS_TONE[order.ws]}>{order.ws}</Chip>;
}
