import { useState } from "react";
import { useStore } from "../../context/storeContext";
import { dateFromToday, formatDate } from "../../lib/format";
import { OrderListItem } from "./OrderListItem";
import { EmptyState } from "../ui/EmptyState";

type Mode = "today" | "yday" | "pick";

export function DailyRecap() {
  const { data } = useStore();
  const [mode, setMode] = useState<Mode>("today");
  const [picked, setPicked] = useState(dateFromToday(0));

  const date =
    mode === "today"
      ? dateFromToday(0)
      : mode === "yday"
        ? dateFromToday(-1)
        : picked;
  const list = data.orders.filter((o) => o.od === date);
  const tab = (m: Mode, label: string) => (
    <button className={mode === m ? "on" : ""} onClick={() => setMode(m)}>
      {label}
    </button>
  );

  return (
    <div className="card">
      <h2>Daily Order Recap</h2>
      <div className="row tabs" style={{ margin: "8px 0" }}>
        {tab("today", "Today")}
        {tab("yday", "Yesterday")}
        {tab("pick", "Pick a Date")}
        <input
          type="date"
          value={picked}
          aria-label="Pick a date"
          onChange={(e) => {
            setPicked(e.target.value);
            setMode("pick");
          }}
        />
      </div>
      <b>
        {list.length} order{list.length === 1 ? "" : "s"}
      </b>{" "}
      on {formatDate(date)}
      {list.length ? (
        list.map((o) => <OrderListItem key={o.id} order={o} />)
      ) : (
        <EmptyState>No orders on this date.</EmptyState>
      )}
    </div>
  );
}
