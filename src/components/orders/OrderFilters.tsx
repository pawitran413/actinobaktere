import type { OrderFilters as Filters } from "../../types";
import { WORK_STATUSES } from "../../lib/constants";
import { DEFAULT_FILTERS } from "./constant";

const SORT_OPTIONS: [Filters["sortBy"], string][] = [
  ["od", "Order date"],
  ["dl", "Deadline"],
  ["price", "Price"],
  ["name", "Name"],
];

interface OrderFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export function OrderFilters({ filters, onChange }: OrderFiltersProps) {
  const updateFilter = <K extends keyof Filters>(key: K, value: Filters[K]) =>
    onChange({ ...filters, [key]: value });

  return (
    <div className="card" style={{ marginBottom: 14 }}>
      <div className="row">
        <input
          type="search"
          placeholder="Search name / WhatsApp"
          value={filters.searchQuery}
          onChange={(event) => updateFilter("searchQuery", event.target.value)}
        />
        <label className="row" style={{ margin: 0 }}>
          From{" "}
          <input
            type="date"
            value={filters.dateFrom}
            onChange={(event) => updateFilter("dateFrom", event.target.value)}
          />
        </label>
        <label className="row" style={{ margin: 0 }}>
          To{" "}
          <input
            type="date"
            value={filters.dateTo}
            onChange={(event) => updateFilter("dateTo", event.target.value)}
          />
        </label>
      </div>

      <div className="row" style={{ marginTop: 8 }}>
        <select
          aria-label="Payment Status"
          value={filters.paymentStatus}
          onChange={(event) =>
            updateFilter(
              "paymentStatus",
              event.target.value as Filters["paymentStatus"],
            )
          }
        >
          <option value="">Payment Status</option>
          <option>Paid</option>
          <option>Unpaid</option>
        </select>
        <select
          aria-label="Work Status"
          value={filters.workStatus}
          onChange={(event) =>
            updateFilter(
              "workStatus",
              event.target.value as Filters["workStatus"],
            )
          }
        >
          <option value="">Work Status</option>
          {WORK_STATUSES.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
        <select
          aria-label="Customer Type"
          value={filters.customerType}
          onChange={(event) =>
            updateFilter(
              "customerType",
              event.target.value as Filters["customerType"],
            )
          }
        >
          <option value="">Customer Type</option>
          <option>New</option>
          <option>Repeat</option>
        </select>
        <select
          aria-label="Sort by"
          value={filters.sortBy}
          onChange={(event) =>
            updateFilter("sortBy", event.target.value as Filters["sortBy"])
          }
        >
          {SORT_OPTIONS.map(([sortKey, label]) => (
            <option key={sortKey} value={sortKey}>
              Sort: {label}
            </option>
          ))}
        </select>
        <button
          className="btn s sm"
          onClick={() =>
            updateFilter("sortDirection", filters.sortDirection === 1 ? -1 : 1)
          }
        >
          {filters.sortDirection > 0 ? "↑ Asc" : "↓ Desc"}
        </button>
        <button className="btn s sm" onClick={() => onChange(DEFAULT_FILTERS)}>
          Clear Filters
        </button>
      </div>
    </div>
  );
}
