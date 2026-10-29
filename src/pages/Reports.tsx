import { useState } from "react";
import { useData } from "../context/DataContext";
import { fd, Rp, ym, mlab } from "../utils"; // paidRec pindah ke DataContext — lihat catatan
import { KpiCard } from "../components/KpiCard";
import { BarChart } from "../components/BarChart";
import { PayChip, WsChip } from "../components/Chips";
import type { ReportRange } from "../types";

export function Reports() {
  const { state, paidRec, livePay } = useData();
  const [R, setR] = useState<ReportRange>({
    mode: "month",
    m: new Date().toISOString().slice(0, 7),
    y: String(new Date().getFullYear()),
    a: "",
    b: "",
  });

  const repRange = (): [string, string] => {
    if (R.mode === "month") return [R.m + "-01", R.m + "-31"];
    if (R.mode === "year") return [R.y + "-01-01", R.y + "-12-31"];
    return [R.a || "0000-01-01", R.b || "9999-12-31"];
  };
  const [a, b] = repRange();
  const inR = (d: string) => d && d >= a && d <= b;
  const payIn = livePay().filter((p) => inR(p.date));
  const rows = state.orders.filter(
    (o) => inR(o.od) || (paidRec(o) && inR(paidRec(o)!.date)),
  );
  const ords = state.orders.filter((o) => inR(o.od));
  const tot = payIn.reduce((s, p) => s + p.amt, 0);

  const daily =
    R.mode === "month" ||
    (R.mode === "range" &&
      R.a &&
      R.b &&
      (new Date(R.b).getTime() - new Date(R.a).getTime()) / 864e5 <= 31);

  const map: Record<string, number> = {};
  payIn.forEach((p) => {
    const k = daily ? p.date.slice(5) : ym(p.date);
    map[k] = (map[k] || 0) + p.amt;
  });
  const chartData = Object.keys(map)
    .sort()
    .map((k) => ({
      l: daily ? k.slice(3) + "/" + k.slice(0, 2) : mlab(k),
      v: map[k],
    }));

  const exportCSV = () => {
    const header = [
      "Order Date",
      "Customer Name",
      "Services",
      "Total Price",
      "Payment Status",
      "Payment Date",
      "Amount Received",
      "Work Status",
    ];
    const body = rows.map((o) => {
      const p = paidRec(o);
      const rc = p && p.date >= a && p.date <= b ? p.amt : 0;
      return [
        o.od,
        o.name,
        o.svc.join("; "),
        o.price,
        o.pay,
        p?.date ?? "",
        rc,
        o.ws,
      ];
    });
    const csv =
      "\ufeff" +
      [header, ...body]
        .map((r) =>
          r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","),
        )
        .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "report.csv";
    link.click();
  };

  const rangeInput =
    R.mode === "month" ? (
      <input
        type="month"
        value={R.m}
        onChange={(e) => setR({ ...R, m: e.target.value })}
      />
    ) : R.mode === "year" ? (
      <input
        type="number"
        value={R.y}
        style={{ width: "90px" }}
        onChange={(e) => setR({ ...R, y: e.target.value })}
      />
    ) : (
      <>
        <input
          type="date"
          value={R.a}
          onChange={(e) => setR({ ...R, a: e.target.value })}
        />
        <input
          type="date"
          value={R.b}
          onChange={(e) => setR({ ...R, b: e.target.value })}
        />
      </>
    );

  return (
    <>
      <div className="row sp" style={{ marginBottom: "12px" }}>
        <h1>Reports</h1>
        <button className="btn" onClick={exportCSV}>
          Export CSV
        </button>
      </div>
      <div className="card row" style={{ marginBottom: "14px" }}>
        <select
          value={R.mode}
          onChange={(e) => setR({ ...R, mode: e.target.value as any })}
        >
          <option value="month">By Month</option>
          <option value="year">By Year</option>
          <option value="range">Date Range</option>
        </select>
        {rangeInput}
      </div>

      <div className="grid g3">
        <KpiCard
          label="Total Money In"
          value={Rp(tot)}
          sub="based on payment date"
        />
        <KpiCard
          label="Total Orders"
          value={ords.length}
          sub="based on order date"
        />
      </div>

      <div className="card" style={{ marginTop: "14px" }}>
        <h2>{daily ? "Daily" : "Monthly"} Revenue Chart</h2>
        <BarChart data={chartData} />
      </div>

      <div className="card" style={{ marginTop: "14px" }}>
        <h2>Transaction Details</h2>
        <div className="tw">
          <table>
            <thead>
              <tr>
                <th>Order Date</th>
                <th>Customer Name</th>
                <th>Services</th>
                <th>Total Price</th>
                <th>Payment Status</th>
                <th>Payment Date</th>
                <th>Amount Received</th>
                <th>Work Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.length ? (
                rows.map((o) => {
                  const p = paidRec(o);
                  const rc = p && p.date >= a && p.date <= b ? p.amt : 0;
                  return (
                    <tr key={o.id}>
                      <td>{fd(o.od)}</td>
                      <td>{o.name}</td>
                      <td>{o.svc.join(", ")}</td>
                      <td>{Rp(o.price)}</td>
                      <td>
                        <PayChip order={o} />
                      </td>
                      <td>{fd(p?.date ?? "")}</td>
                      <td>{Rp(rc)}</td>
                      <td>
                        <WsChip order={o} />
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8}>
                    <div className="empty">No transactions in this period.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <small style={{ color: "var(--mu)" }}>
          A row appears if its order date or payment date falls in the period.
          The Amount Received column only counts payments made within the
          period.
        </small>
      </div>
    </>
  );
}
