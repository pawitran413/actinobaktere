import { useStore } from "../../context/storeContext";
import {
  getDeadlineState,
  isAwaitingRevision,
  getActivePayments,
  getMonthlyRevenue,
} from "../../lib/business";
import {
  dateFromToday,
  formatDate,
  formatMonthLabel,
  normalizePhoneNumber,
  formatRupiah,
  toIsoDate,
  getYearMonth,
} from "../../lib/format";
import { BarChart } from "../ui/BarChart";
import { Chip } from "../ui/Chip";
import { HeroDeco } from "../ui/Decorations";
import { EmptyState } from "../ui/EmptyState";
import { KpiCard } from "../ui/KpiCard";
import { Mascot } from "../ui/Mascot";
import { DailyRecap } from "./DailyRecap";
import { OrderListItem } from "./OrderListItem";

/** The last `count` month keys (YYYY-MM), oldest first. */
function lastMonths(count: number) {
  const keys: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - i);
    keys.push(getYearMonth(toIsoDate(d)));
  }
  return keys;
}

export function Dashboard() {
  const { data } = useStore();
  const today = dateFromToday(0);
  const month = getYearMonth(today);

  const live = getActivePayments(data);
  const moneyThisMonth = live
    .filter((p) => getYearMonth(p.date) === month)
    .reduce((a, p) => a + p.amt, 0);
  const moneyToday = live
    .filter((p) => p.date === today)
    .reduce((a, p) => a + p.amt, 0);
  const ordersThisMonth = data.orders.filter(
    (o) => getYearMonth(o.od) === month,
  ).length;

  const perPhone: Record<string, number> = {};
  data.orders.forEach((o) => {
    const k = normalizePhoneNumber(o.wa);
    perPhone[k] = (perPhone[k] || 0) + 1;
  });
  const customers = Object.keys(perPhone).length;
  const repeatCustomers = Object.values(perPhone).filter((n) => n > 1).length;

  const reminders = data.orders
    .filter((o) => getDeadlineState(o))
    .sort((a, b) => (a.dl < b.dl ? -1 : 1));
  const awaiting = data.orders.filter(isAwaitingRevision);

  const revenue = getMonthlyRevenue(data);
  const chartData = lastMonths(6).map((yearMonth) => ({
    label: formatMonthLabel(yearMonth),
    value: revenue[yearMonth] || 0,
  }));

  return (
    <>
      <div className="hero">
        <Mascot width={124} />
        <div>
          <h1>Hello, Actinobaktere! 🍀</h1>
          <div style={{ margin: "2px 0 10px" }}>
            Your document-formatting business summary for today,{" "}
            {formatDate(today)}.
          </div>
          <span className="pill">Hmph... don't forget those deadlines!</span>
        </div>
        <HeroDeco />
      </div>

      <div className="grid g3">
        <KpiCard
          label="Money In"
          value={formatRupiah(moneyToday)}
          hint={`today · this month: ${formatRupiah(moneyThisMonth)}`}
        />
        <KpiCard
          label="Total Orders"
          value={ordersThisMonth}
          hint="created this month (order date)"
        />
        <KpiCard
          label="Total Customers"
          value={customers}
          hint="based on WhatsApp number"
        />
        <KpiCard
          label="Repeat Customers"
          value={repeatCustomers}
          hint="ordered more than once"
        />
        <KpiCard
          label="Deadline Reminders"
          value={reminders.length}
          hint="overdue / today / tomorrow"
        />
        <KpiCard
          label="Orders Awaiting Revision"
          value={awaiting.length}
          hint="status Awaiting Revision"
        />
      </div>

      <div className="grid g2" style={{ marginTop: 14 }}>
        <div className="card">
          <h2>Monthly Revenue Chart</h2>
          <small style={{ color: "var(--mu)" }}>
            Based on the date money was received
          </small>
          <BarChart data={chartData} />
        </div>

        <DailyRecap />

        <div className="card">
          <h2>Deadline Reminders</h2>
          {reminders.length ? (
            reminders.map((o) => (
              <OrderListItem
                key={o.id}
                order={o}
                extra={
                  <Chip tone={o.dl < today ? "bad" : "warn"}>
                    {getDeadlineState(o)}
                  </Chip>
                }
              />
            ))
          ) : (
            <EmptyState mascot={60}>
              No urgent deadlines. Relax for now!
            </EmptyState>
          )}
        </div>

        <div className="card">
          <h2>Orders Awaiting Revision</h2>
          {awaiting.length ? (
            awaiting.map((o) => <OrderListItem key={o.id} order={o} />)
          ) : (
            <EmptyState>No revisions waiting.</EmptyState>
          )}
        </div>
      </div>
    </>
  );
}
