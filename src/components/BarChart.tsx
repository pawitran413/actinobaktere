interface BarDatum {
  l: string;
  v: number;
}

export function BarChart({ data, h = 150 }: { data: BarDatum[]; h?: number }) {
  if (!data.length)
    return <div className="empty">No money received in this period.</div>;
  const mx = Math.max(1, ...data.map((d) => d.v));
  const w = Math.max(300, data.length * 56);

  return (
    <div className="tw">
      <svg
        viewBox={`0 0 ${w} ${h + 34}`}
        width="100%"
        style={{ minWidth: `${Math.min(w, 560)}px` }}
        role="img"
        aria-label="Money received chart"
      >
        {data.map((d, i) => {
          const bh = (d.v / mx) * h;
          const x = i * 56 + 10;
          const label =
            d.v >= 1e6
              ? (d.v / 1e6).toFixed(1) + "M"
              : Math.round(d.v / 1e3) + "k";
          return (
            <g key={i}>
              <rect
                x={x}
                y={h - bh + 4}
                width={36}
                height={bh}
                rx={8}
                fill="var(--g)"
              />
              <text
                x={x + 18}
                y={h - bh}
                textAnchor="middle"
                fontSize={10}
                fill="var(--tx)"
              >
                {label}
              </text>
              <text
                x={x + 18}
                y={h + 22}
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
