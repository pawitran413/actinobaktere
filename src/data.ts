import type { DataState, PaymentStatus, WorkStatus } from "./types";
import { SV, MIG } from "./constants";

export function migrate(d: DataState): DataState {
  const m = (x: string) => MIG[x] || x;
  (d.orders || []).forEach((o) => {
    o.ws = m(o.ws) as WorkStatus;
    o.pay = m(o.pay) as PaymentStatus;
    o.svc = (o.svc || []).map(m);
  });
  if (d.services) {
    const seen = new Set<string>();
    d.services = d.services
      .map((v) => ({ ...v, n: m(v.n) }))
      .filter((v) => !seen.has(v.n) && (seen.add(v.n), true));
  }
  return d;
}

export function empty(): DataState {
  return {
    orders: [],
    payments: [],
    services: SV.map((n) => ({ n, active: true })),
    nid: 1,
    pid: 1,
  };
}
