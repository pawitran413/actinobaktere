import { Char } from "./Decorations";

const KCH: Record<string, string> = {
  "Money In": "clover",
  "Total Money In": "clover",
  "Total Orders": "choc",
  "Total Customers": "mg",
  "Repeat Customers": "mb",
  "Deadline Reminders": "mush",
  "Orders Awaiting Revision": "sprout",
};

export function KpiCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: React.ReactNode;
  sub: string;
}) {
  const key = KCH[label] ?? "leaf";
  return (
    <div className="card kpi">
      <div className="kch" aria-hidden="true">
        <Char kind={key as any} />
      </div>
      <div className="l">{label}</div>
      <div className="v">{value}</div>
      <small>{sub}</small>
    </div>
  );
}
