import { EmptyState } from "./EmptyState";

export interface BarDatum {
  l: string;
  v: number;
}

const short = (v: number) =>
  v >= 1e6 ? (v / 1e6).toFixed(1) + "M" : Math.round(v / 1e3) + "k";

export function BarChart({
  data,
  height = 150,
}: {
  data: BarDatum[];
  height?: number;
}) {
  if (!data.length)
    return <EmptyState>No money received in this period.</EmptyState>;

  const max = Math.max(1, ...data.map((d) => d.v));
  const width = Math.max(300, data.length * 56);

  return (
    <div className="tw">
      <svg
        viewBox={`0 0 ${width} ${height + 34}`}
        width="100%"
        style={{ minWidth: Math.min(width, 560) }}
        role="img"
        aria-label="Money received chart"
      >
        {data.map((d, i) => {
          const bh = (d.v / max) * height;
          const x = i * 56 + 10;
          return (
            <g key={d.l + i}>
              <rect
                x={x}
                y={height - bh + 4}
                width={36}
                height={bh}
                rx={8}
                fill="var(--g)"
              />
              <text
                x={x + 18}
                y={height - bh}
                textAnchor="middle"
                fontSize={10}
                fill="var(--tx)"
              >
                {short(d.v)}
              </text>
              <text
                x={x + 18}
                y={height + 22}
                textAnchor="middle"
                fontSize={11}
                fill="var(--mu)"
              >
                {d.l}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
