import type { AppData, Order, PayStatus, Service, WorkStatus } from "../types";
import { DEFAULT_SERVICES, LEGACY_LABELS, STORAGE_KEY } from "./constants";

export function emptyData(): AppData {
  return {
    orders: [],
    payments: [],
    services: DEFAULT_SERVICES.map((n) => ({ n, active: true })),
    nid: 1,
    pid: 1,
  };
}

const legacy = (x: string) => LEGACY_LABELS[x] ?? x;

/** Fills in missing fields and converts old Indonesian labels. Mutates and returns `d`. */
export function migrateData(d: AppData): AppData {
  d.orders = d.orders ?? [];
  d.payments = d.payments ?? [];
  d.nid = d.nid ?? 1;
  d.pid = d.pid ?? 1;

  d.orders.forEach((o: Order) => {
    o.ws = legacy(o.ws) as WorkStatus;
    o.pay = legacy(o.pay) as PayStatus;
    o.svc = (o.svc ?? []).map(legacy);
    o.revs = o.revs ?? [];
  });

  const seen = new Set<string>();
  const services: Service[] = d.services ?? emptyData().services;
  d.services = services
    .map((v) => ({ ...v, n: legacy(v.n) }))
    .filter((v) => !seen.has(v.n) && seen.add(v.n));
  return d;
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as AppData) : null;
    if (parsed && Array.isArray(parsed.orders)) return migrateData(parsed);
  } catch {
    /* fall through to empty data */
  }
  return emptyData();
}

export function saveData(d: AppData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(d));
    return true;
  } catch {
    return false;
  }
}
