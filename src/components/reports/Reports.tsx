import { useState } from "react";
import type { ReportMode, ReportPeriod } from "../../types";
import { useStore } from "../../context/storeContext";
import { useUI } from "../../context/uiContext";
import { findActivePayment } from "../../lib/business";
import { downloadCsv } from "../../lib/download";
import {
  dateFromToday,
  formatDate,
  formatMonthLabel,
  formatRupiah,
  getYearMonth,
} from "../../lib/format";
import {
  REPORT_COLUMN_HEADERS,
  buildReport,
  buildReportCsvRows,
  getAmountReceivedInPeriod,
} from "../../lib/reports";
import { BarChart } from "../ui/BarChart";
import { PayChip, WorkChip } from "../ui/Chip";
import { EmptyState } from "../ui/EmptyState";
import { KpiCard } from "../ui/KpiCard";

const MS_PER_DAY = 864e5;
/** Date ranges up to this many days get a per-day chart; longer ones per month. */
const MAX_DAILY_CHART_RANGE_DAYS = 31;

export function Reports() {
  const { data } = useStore();
  const { toast } = useUI();
  const [period, setPeriod] = useState<ReportPeriod>({
    mode: "month",
    month: getYearMonth(dateFromToday(0)),
    year: new Date().getFullYear(),
    from: "",
    to: "",
  });

  const report = buildReport(data, period);

  const isDailyChart =
    period.mode === "month" ||
    (period.mode === "range" &&
      !!period.from &&
      !!period.to &&
      (+new Date(period.to) - +new Date(period.from)) / MS_PER_DAY <=
        MAX_DAILY_CHART_RANGE_DAYS);

  // Bucket key: "MM-DD" for the daily chart, "YYYY-MM" for the monthly chart.
  const revenueByBucket: Record<string, number> = {};
  report.payments.forEach((payment) => {
    const bucketKey = isDailyChart
      ? payment.date.slice(5)
      : getYearMonth(payment.date);
    revenueByBucket[bucketKey] =
      (revenueByBucket[bucketKey] || 0) + payment.amt;
  });

  const chartData = Object.keys(revenueByBucket)
    .sort()
    .map((bucketKey) => ({
      label: isDailyChart
        ? bucketKey.slice(3) + "/" + bucketKey.slice(0, 2)
        : formatMonthLabel(bucketKey),
      value: revenueByBucket[bucketKey],
    }));

  const handleExportCsv = () =>
    toast(
      "File downloaded: " +
        downloadCsv(buildReportCsvRows(data, report), "report"),
    );

  return (
    <>
      <div className="row sp" style={{ marginBottom: 12 }}>
        <h1>Reports</h1>
        <button className="btn" onClick={handleExportCsv}>
          Export CSV
        </button>
      </div>

      <div className="card row" style={{ marginBottom: 14 }}>
        <select
          aria-label="Report period"
          value={period.mode}
          onChange={(event) =>
            setPeriod({ ...period, mode: event.target.value as ReportMode })
          }
        >
          <option value="month">By Month</option>
          <option value="year">By Year</option>
          <option value="range">Date Range</option>
          <option value="all">All Time</option>
        </select>
        {period.mode === "month" && (
          <input
            type="month"
            value={period.month}
            onChange={(event) =>
              setPeriod({ ...period, month: event.target.value })
            }
          />
        )}
        {period.mode === "year" && (
          <input
            type="number"
            value={period.year}
            style={{ width: 90 }}
            onChange={(event) =>
              setPeriod({ ...period, year: Number(event.target.value) })
            }
          />
        )}
        {period.mode === "range" && (
          <>
            <input
              type="date"
              value={period.from}
              aria-label="From"
              onChange={(event) =>
                setPeriod({ ...period, from: event.target.value })
              }
            />
            <input
              type="date"
              value={period.to}
              aria-label="To"
              onChange={(event) =>
                setPeriod({ ...period, to: event.target.value })
              }
            />
          </>
        )}
      </div>

      <div className="grid g3">
        <KpiCard
          label="Total Money In"
          value={formatRupiah(report.totalReceived)}
          hint="based on payment date"
        />
        <KpiCard
          label="Total Orders"
          value={report.ordersInPeriod.length}
          hint="based on order date"
        />
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <h2>{isDailyChart ? "Daily" : "Monthly"} Revenue Chart</h2>
        <BarChart data={chartData} />
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <h2>Transaction Details</h2>
        <div className="tw">
          <table>
            <thead>
              <tr>
                {REPORT_COLUMN_HEADERS.map((header) => (
                  <th key={header}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {report.transactionOrders.length ? (
                report.transactionOrders.map((order) => (
                  <tr key={order.id}>
                    <td>{formatDate(order.od)}</td>
                    <td>{order.name}</td>
                    <td>{order.svc.join(", ")}</td>
                    <td>{formatRupiah(order.price)}</td>
                    <td>
                      <PayChip order={order} />
                    </td>
                    <td>{formatDate(findActivePayment(data, order)?.date)}</td>
                    <td>
                      {formatRupiah(
                        getAmountReceivedInPeriod(data, order, report),
                      )}
                    </td>
                    <td>
                      <WorkChip order={order} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={REPORT_COLUMN_HEADERS.length}>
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
