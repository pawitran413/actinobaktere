import type { OrderFilters as Filters } from "../../types";
import { WORK_STATUSES } from "../../lib/constants";
import { DEFAULT_FILTERS } from "./constant";



const SORT_OPTIONS: [Filters["sort"], string][] = [
  ["od", "Order date"],
  ["dl", "Deadline"],
  ["price", "Price"],
  ["name", "Name"],
];

interface OrderFiltersProps {
  filters: Filters;
  onChange: (f: Filters) => void;
}

export function OrderFilters({ filters: f, onChange }: OrderFiltersProps) {
  const set = <K extends keyof Filters>(key: K, value: Filters[K]) =>
    onChange({ ...f, [key]: value });

  return (
    <div className="card" style={{ marginBottom: 14 }}>
      <div className="row">
        <input
          type="search"
          placeholder="Search name / WhatsApp"
          value={f.q}
          onChange={(e) => set("q", e.target.value)}
        />
        <label className="row" style={{ margin: 0 }}>
          From{" "}
          <input
            type="date"
            value={f.from}
            onChange={(e) => set("from", e.target.value)}
          />
        </label>
        <label className="row" style={{ margin: 0 }}>
          To{" "}
          <input
            type="date"
            value={f.to}
            onChange={(e) => set("to", e.target.value)}
          />
        </label>
      </div>

      <div className="row" style={{ marginTop: 8 }}>
        <select
          aria-label="Payment Status"
          value={f.pay}
          onChange={(e) => set("pay", e.target.value as Filters["pay"])}
        >
          <option value="">Payment Status</option>
          <option>Paid</option>
          <option>Unpaid</option>
        </select>
        <select
          aria-label="Work Status"
          value={f.ws}
          onChange={(e) => set("ws", e.target.value as Filters["ws"])}
        >
          <option value="">Work Status</option>
          {WORK_STATUSES.map((w) => (
            <option key={w}>{w}</option>
          ))}
        </select>
        <select
          aria-label="Customer Type"
          value={f.ct}
          onChange={(e) => set("ct", e.target.value as Filters["ct"])}
        >
          <option value="">Customer Type</option>
          <option>New</option>
          <option>Repeat</option>
        </select>
        <select
          aria-label="Sort by"
          value={f.sort}
          onChange={(e) => set("sort", e.target.value as Filters["sort"])}
        >
          {SORT_OPTIONS.map(([v, l]) => (
            <option key={v} value={v}>
              Sort: {l}
            </option>
          ))}
        </select>
        <button
          className="btn s sm"
          onClick={() => set("dir", f.dir === 1 ? -1 : 1)}
        >
          {f.dir > 0 ? "↑ Asc" : "↓ Desc"}
        </button>
        <button className="btn s sm" onClick={() => onChange(DEFAULT_FILTERS)}>
          Clear Filters
        </button>
      </div>
    </div>
  );
}
