import { useState } from "react";
import type { ReportMode, ReportPeriod } from "../../types";
import { useStore } from "../../context/storeContext";
import { useUI } from "../../context/uiContext";
import { paymentOf } from "../../lib/business";
import { downloadCsv } from "../../lib/download";
import {
  dateOffset,
  formatDate,
  monthLabel,
  rupiah,
  yearMonth,
} from "../../lib/format";
import { amountInPeriod, buildReport, reportCsvRows } from "../../lib/reports";
import { BarChart } from "../ui/BarChart";
import { PayChip, WorkChip } from "../ui/Chip";
import { EmptyState } from "../ui/EmptyState";
import { KpiCard } from "../ui/KpiCard";

const HEADERS = [
  "Order Date",
  "Customer Name",
  "Services",
  "Total Price",
  "Payment Status",
  "Payment Date",
  "Amount Received",
  "Work Status",
];

export function Reports() {
  const { data } = useStore();
  const { toast } = useUI();
  const [R, setR] = useState<ReportPeriod>({
    mode: "month",
    m: yearMonth(dateOffset(0)),
    y: new Date().getFullYear(),
    a: "",
    b: "",
  });

  const report = buildReport(data, R);
  const daily =
    R.mode === "month" ||
    (R.mode === "range" &&
      !!R.a &&
      !!R.b &&
      (+new Date(R.b) - +new Date(R.a)) / 864e5 <= 31);

  const buckets: Record<string, number> = {};
  report.pay.forEach((p) => {
    const k = daily ? p.date.slice(5) : yearMonth(p.date);
    buckets[k] = (buckets[k] || 0) + p.amt;
  });
  const chartData = Object.keys(buckets)
    .sort()
    .map((k) => ({
      l: daily ? k.slice(3) + "/" + k.slice(0, 2) : monthLabel(k),
      v: buckets[k],
    }));

  const exportCsv = () =>
    toast(
      "File downloaded: " + downloadCsv(reportCsvRows(data, report), "report"),
    );

  return (
    <>
      <div className="row sp" style={{ marginBottom: 12 }}>
        <h1>Reports</h1>
        <button className="btn" onClick={exportCsv}>
          Export CSV
        </button>
      </div>

      <div className="card row" style={{ marginBottom: 14 }}>
        <select
          aria-label="Report period"
          value={R.mode}
          onChange={(e) => setR({ ...R, mode: e.target.value as ReportMode })}
        >
          <option value="month">By Month</option>
          <option value="year">By Year</option>
          <option value="range">Date Range</option>
        </select>
        {R.mode === "month" && (
          <input
            type="month"
            value={R.m}
            onChange={(e) => setR({ ...R, m: e.target.value })}
          />
        )}
        {R.mode === "year" && (
          <input
            type="number"
            value={R.y}
            style={{ width: 90 }}
            onChange={(e) => setR({ ...R, y: Number(e.target.value) })}
          />
        )}
        {R.mode === "range" && (
          <>
            <input
              type="date"
              value={R.a}
              aria-label="From"
              onChange={(e) => setR({ ...R, a: e.target.value })}
            />
            <input
              type="date"
              value={R.b}
              aria-label="To"
              onChange={(e) => setR({ ...R, b: e.target.value })}
            />
          </>
        )}
      </div>

      <div className="grid g3">
        <KpiCard
          label="Total Money In"
          value={rupiah(report.total)}
          hint="based on payment date"
        />
        <KpiCard
          label="Total Orders"
          value={report.ords.length}
          hint="based on order date"
        />
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <h2>{daily ? "Daily" : "Monthly"} Revenue Chart</h2>
        <BarChart data={chartData} />
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <h2>Transaction Details</h2>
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
              {report.rows.length ? (
                report.rows.map((o) => (
                  <tr key={o.id}>
                    <td>{formatDate(o.od)}</td>
                    <td>{o.name}</td>
                    <td>{o.svc.join(", ")}</td>
                    <td>{rupiah(o.price)}</td>
                    <td>
                      <PayChip order={o} />
                    </td>
                    <td>{formatDate(paymentOf(data, o)?.date)}</td>
                    <td>{rupiah(amountInPeriod(data, o, report))}</td>
                    <td>
                      <WorkChip order={o} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={HEADERS.length}>
                    <EmptyState>No transactions in this period.</EmptyState>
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
