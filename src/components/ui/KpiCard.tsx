import type { ReactNode } from "react";
import { Character, type CharacterKind } from "./Characters";

const KPI_CHARACTER: Record<string, CharacterKind> = {
  "Money In": "clover",
  "Total Money In": "clover",
  "Total Orders": "choc",
  "Total Customers": "mg",
  "Repeat Customers": "mb",
  "Deadline Reminders": "mush",
  "Orders Awaiting Revision": "sprout",
};

interface KpiCardProps {
  label: string;
  value: ReactNode;
  hint?: string;
}

export function KpiCard({ label, value, hint }: KpiCardProps) {
  return (
    <div className="card kpi">
      <div className="kch" aria-hidden="true">
        <Character kind={KPI_CHARACTER[label] ?? "leaf"} />
      </div>
      <div className="l">{label}</div>
      <div className="v">{value}</div>
      {hint && <small>{hint}</small>}
    </div>
  );
}
