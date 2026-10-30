import type { Order } from "../../types";
import { useStore } from "../../context/storeContext";
import { useUI } from "../../context/uiContext";
import {
  getCustomerType,
  getDeadlineState,
  hasNameMismatch,
} from "../../lib/business";
import { dateFromToday, formatDate, formatRupiah } from "../../lib/format";
import { Chip, PayChip, WorkChip } from "../ui/Chip";
import { EmptyState } from "../ui/EmptyState";

const HEADERS = [
  "Order Date",
  "Customer Name",
  "Services",
  "Total Price",
  "Deadline",
  "Payment Status",
  "Work Status",
  "Customer Type",
  "Actions",
];

export function OrderTable({
  orders,
  total,
}: {
  orders: Order[];
  total: number;
}) {
  const { data } = useStore();
  const { openDetail, openForm } = useUI();
  const today = dateFromToday(0);

  return (
    <div className="card">
      <div className="tw">
        <table>
          <thead>
            <tr>
              {HEADERS.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.length ? (
              orders.map((o) => {
                const dl = getDeadlineState(o);
                const ct = getCustomerType(data, o);
                return (
                  <tr key={o.id}>
                    <td>{formatDate(o.od)}</td>
                    <td>
                      <b>{o.name}</b>
                      <br />
                      <small>{o.wa}</small>
                      {hasNameMismatch(data, o) && (
                        <>
                          <br />
                          <Chip tone="warn">⚠ Check name</Chip>
                        </>
                      )}
                    </td>
                    <td>{o.svc.join(", ")}</td>
                    <td>{formatRupiah(o.price)}</td>
                    <td>
                      {formatDate(o.dl)}
                      {dl && (
                        <>
                          <br />
                          <Chip tone={o.dl < today ? "bad" : "warn"}>{dl}</Chip>
                        </>
                      )}
                    </td>
                    <td>
                      <PayChip order={o} />
                    </td>
                    <td>
                      <WorkChip order={o} />
                    </td>
                    <td>
                      <Chip tone={ct === "Repeat" ? "ok" : "info"}>{ct}</Chip>
                    </td>
                    <td>
                      <button
                        className="btn sm s"
                        onClick={() => openDetail(o.id)}
                      >
                        Details
                      </button>{" "}
                      <button
                        className="btn sm s"
                        onClick={() => openForm(o.id)}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={HEADERS.length}>
                  <EmptyState mascot={70}>
                    No matching orders. Try clearing the filters.
                  </EmptyState>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div style={{ marginTop: 8, color: "var(--mu)" }}>
        {orders.length} of {total} orders
      </div>
    </div>
  );
}
