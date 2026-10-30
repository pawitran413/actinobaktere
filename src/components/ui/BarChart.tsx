import { EmptyState } from "./EmptyState";

export interface BarDatum {
  label: string;
  value: number;
}

const formatCompactAmount = (value: number) =>
  value >= 1e6 ? (value / 1e6).toFixed(1) + "M" : Math.round(value / 1e3) + "k";

export function BarChart({
  data,
  height = 150,
}: {
  data: BarDatum[];
  height?: number;
}) {
  if (!data.length)
    return <EmptyState>No money received in this period.</EmptyState>;

  const maxValue = Math.max(1, ...data.map((bar) => bar.value));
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
        {data.map((bar, index) => {
          const barHeight = (bar.value / maxValue) * height;
          const x = index * 56 + 10;
          return (
            <g key={bar.label + index}>
              <rect
                x={x}
                y={height - barHeight + 4}
                width={36}
                height={barHeight}
                rx={8}
                fill="var(--g)"
              />
              <text
                x={x + 18}
                y={height - barHeight}
                textAnchor="middle"
                fontSize={10}
                fill="var(--tx)"
              >
                {formatCompactAmount(bar.value)}
              </text>
              <text
                x={x + 18}
                y={height + 22}
                textAnchor="middle"
                fontSize={11}
                fill="var(--mu)"
              >
                {bar.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
