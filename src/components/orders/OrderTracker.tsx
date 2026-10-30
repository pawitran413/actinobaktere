import { useState } from "react";
import type { OrderFilters as Filters } from "../../types";
import { useStore } from "../../context/storeContext";
import { useUI } from "../../context/uiContext";
import { filterOrders } from "../../lib/business";
import { OrderFilters } from "./OrderFilters";
import { OrderTable } from "./OrderTable";
import { DEFAULT_FILTERS } from "./constant";

export function OrderTracker() {
  const { data } = useStore();
  const { openForm } = useUI();
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);

  return (
    <>
      <div className="row sp" style={{ marginBottom: 12 }}>
        <h1>Order Tracker</h1>
        <button className="btn" onClick={() => openForm()}>
          + Add Order
        </button>
      </div>
      <OrderFilters filters={filters} onChange={setFilters} />
      <OrderTable
        orders={filterOrders(data, filters)}
        total={data.orders.length}
      />
    </>
  );
}
