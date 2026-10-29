import { useState } from "react";
import { useData } from "../context/DataContext";
import { T, fd, Rp, ym, mlab, dlState } from "../utils";
import { KpiCard } from "../components/KpiCard";
import { BarChart } from "../components/BarChart";
import { OrderRow } from "../components/OrderRow";
import { Mascot } from "../components/Mascot";
import { Char } from "../components/Decorations";
import { Chip } from "../components/Chips";

export function Dashboard() {
  const { state, livePay } = useData();
  const [RD, setRD] = useState<"today" | "yday" | "pick">("today");
  const [RDATE, setRDATE] = useState(T(0));

  const nowMonth = T(0).slice(0, 7);
  const inMonth = livePay()
    .filter((p) => ym(p.date) === nowMonth)
    .reduce((a, p) => a + p.amt, 0);
  const ords = state.orders.filter((o) => ym(o.od) === nowMonth).length;

  const phones: Record<string, number> = {};
  state.orders.forEach((o) => {
    const k = o.wa.replace(/\D/g, "");
    phones[k] = (phones[k] || 0) + 1;
  });
  const uniq = Object.keys(phones).length;
  const repeat = Object.values(phones).filter((n) => n > 1).length;

  const reminders = state.orders
    .filter((o) => dlState(o) !== "")
    .sort((a, b) => (a.dl < b.dl ? -1 : 1));
  const revision = state.orders.filter((o) => o.ws === "Awaiting Revision");

  const revByMonth: Record<string, number> = {};
  livePay().forEach((p) => {
    const k = ym(p.date);
    revByMonth[k] = (revByMonth[k] || 0) + p.amt;
  });
  const keys: string[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - i);
    keys.push(d.toISOString().slice(0, 7));
  }

  const recapDate = RD === "today" ? T(0) : RD === "yday" ? T(-1) : RDATE;
  const recapList = state.orders.filter((o) => o.od === recapDate);

  return (
    <>
      <div className="hero">
        <Mascot width={124} />
        <div>
          <h1>Hello, Actinobaktere! 🍀</h1>
          <div style={{ margin: "2px 0 10px" }}>
            Your document-formatting business summary for today, {fd(T(0))}.
          </div>
          <span className="pill">Hmph... don't forget those deadlines!</span>
        </div>
        <div className="herodeco" aria-hidden="true">
          {(["mush", "sprout", "clover", "leaf"] as const).map((k) => (
            <div className="d" key={k}>
              <Char kind={k} />
            </div>
          ))}
        </div>
      </div>

      <div className="grid g3">
        <KpiCard
          label="Money In"
          value={Rp(inMonth)}
          sub={
            "this month · all time: " +
            Rp(livePay().reduce((a, p) => a + p.amt, 0))
          }
        />
        <KpiCard
          label="Total Orders"
          value={ords}
          sub="created this month (order date)"
        />
        <KpiCard
          label="Total Customers"
          value={uniq}
          sub="based on WhatsApp number"
        />
        <KpiCard
          label="Repeat Customers"
          value={repeat}
          sub="ordered more than once"
        />
        <KpiCard
          label="Deadline Reminders"
          value={reminders.length}
          sub="overdue / today / tomorrow"
        />
        <KpiCard
          label="Orders Awaiting Revision"
          value={revision.length}
          sub="status Awaiting Revision"
        />
      </div>

      <div className="grid g2" style={{ marginTop: "14px" }}>
        <div className="card">
          <h2>Monthly Revenue Chart</h2>
          <small style={{ color: "var(--mu)" }}>
            Based on the date money was received
          </small>
          <BarChart
            data={keys.map((x) => ({ l: mlab(x), v: revByMonth[x] || 0 }))}
          />
        </div>

        <div className="card">
          <h2>Daily Order Recap</h2>
          <div className="row tabs" style={{ margin: "8px 0" }}>
            <button
              className={RD === "today" ? "on" : ""}
              onClick={() => setRD("today")}
            >
              Today
            </button>
            <button
              className={RD === "yday" ? "on" : ""}
              onClick={() => setRD("yday")}
            >
              Yesterday
            </button>
            <button
              className={RD === "pick" ? "on" : ""}
              onClick={() => setRD("pick")}
            >
              Pick a Date
            </button>
            <input
              type="date"
              value={RDATE}
              onChange={(e) => {
                setRDATE(e.target.value);
                setRD("pick");
              }}
              aria-label="Pick a date"
            />
          </div>
          <div id="recap">
            <b>
              {recapList.length} order{recapList.length === 1 ? "" : "s"}
            </b>{" "}
            on {fd(recapDate)}
            {recapList.length ? (
              recapList.map((o) => <OrderRow key={o.id} order={o} />)
            ) : (
              <div className="empty">No orders on this date.</div>
            )}
          </div>
        </div>

        <div className="card">
          <h2>Deadline Reminders</h2>
          {reminders.length ? (
            reminders.map((o) => (
              <OrderRow
                key={o.id}
                order={o}
                extra={
                  <Chip cls={o.dl < T(0) ? "bad" : "warn"}>{dlState(o)}</Chip>
                }
              />
            ))
          ) : (
            <div className="empty">
              <Mascot width={60} variant="b" />
              No urgent deadlines. Relax for now!
            </div>
          )}
        </div>

        <div className="card">
          <h2>Orders Awaiting Revision</h2>
          {revision.length ? (
            revision.map((o) => <OrderRow key={o.id} order={o} />)
          ) : (
            <div className="empty">No revisions waiting.</div>
          )}
        </div>
      </div>
    </>
  );
}
