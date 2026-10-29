interface MascotProps {
  width: number;
  variant?: "g" | "b";
}

export function Mascot({ width, variant = "g" }: MascotProps) {
  const br = variant === "b";
  const sc = br ? "#8a5a36" : "#2f6b45";
  const sh = br ? "#b08d57" : "#5aa05f";

  const clovers = [
    [30, 26],
    [60, 15],
    [90, 26],
    [14, 60],
    [106, 60],
    [16, 92],
    [104, 92],
  ] as const;

  return (
    <svg
      width={width}
      viewBox="0 0 120 150"
      role="img"
      aria-label="Actinobaktere mascot"
    >
      <ellipse cx="51" cy="141" rx="11" ry="6" fill="#222" />
      <ellipse cx="69" cy="141" rx="11" ry="6" fill="#222" />
      <rect x="45" y="126" width="11" height="14" rx="4" fill="#f6d2b0" />
      <rect x="64" y="126" width="11" height="14" rx="4" fill="#f6d2b0" />
      <rect x="40" y="98" width="40" height="32" rx="13" fill={sh} />
      <ellipse cx="38" cy="112" rx="6" ry="11" fill={sh} />
      <ellipse cx="82" cy="112" rx="6" ry="11" fill={sh} />

      {br ? (
        <>
          <rect x="57" y="6" width="6" height="12" fill="#6b4426" />
          <rect x="32" y="2" width="56" height="5" rx="2.5" fill="#b78a5a" />
          <path
            d="M14 68C10 12 110 12 106 68L108 84C94 74 26 74 12 84Z"
            fill={sc}
          />
          <ellipse cx="15" cy="78" rx="7" ry="12" fill="#6b4426" />
          <ellipse cx="105" cy="78" rx="7" ry="12" fill="#6b4426" />
        </>
      ) : (
        <>
          <path
            d="M10 68C6 4 114 4 110 68L114 106C96 94 24 94 6 106Z"
            fill={sc}
          />
          {clovers.map(([x, y], i) => (
            <g key={i} fill="#fff">
              <circle cx={x} cy={y - 3} r="3.4" />
              <circle cx={x - 3} cy={y + 2} r="3.4" />
              <circle cx={x + 3} cy={y + 2} r="3.4" />
            </g>
          ))}
        </>
      )}

      <ellipse cx="60" cy="68" rx="41" ry="35" fill="#f6d2b0" />
      <path
        d="M20 58C24 24 96 24 100 58L90 46 78 58 62 40 46 58 32 46Z"
        fill="#1d1a17"
      />

      {br && (
        <>
          <circle
            cx="45"
            cy="30"
            r="11"
            fill="#d9cdb2"
            stroke="#5a3d22"
            strokeWidth={3}
          />
          <circle
            cx="75"
            cy="30"
            r="11"
            fill="#d9cdb2"
            stroke="#5a3d22"
            strokeWidth={3}
          />
          <circle cx="45" cy="30" r="6" fill="#2a2a24" />
          <circle cx="75" cy="30" r="6" fill="#2a2a24" />
        </>
      )}

      <ellipse cx="43" cy="73" rx="12" ry="10" fill="#fff" />
      <ellipse cx="77" cy="73" rx="12" ry="10" fill="#fff" />
      <circle cx="39" cy="74" r="7" fill="#3a2418" />
      <circle cx="73" cy="74" r="7" fill="#3a2418" />
      <circle cx="36.5" cy="71" r="2.4" fill="#fff" />
      <circle cx="70.5" cy="71" r="2.4" fill="#fff" />
      <path
        d="M30 65Q43 59 56 67M64 67Q77 59 90 65"
        stroke="#1d1a17"
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="29" cy="89" r="8" fill="#f08f7a" opacity={0.6} />
      <circle cx="91" cy="89" r="8" fill="#f08f7a" opacity={0.6} />
      <g fill="#c9835f">
        <circle cx="46" cy="87" r="1" />
        <circle cx="52" cy="90" r="1" />
        <circle cx="68" cy="90" r="1" />
        <circle cx="74" cy="87" r="1" />
        <circle cx="60" cy="88" r="1" />
      </g>
      <circle cx="60" cy="82" r="2.2" fill="#e3a07c" />
      <path
        d="M53 95Q60 90 67 95"
        stroke="#8a4b3a"
        strokeWidth={2.2}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M48 100L60 122 72 100"
        stroke="#3a3a30"
        strokeWidth={2}
        fill="none"
      />
      <rect x="54" y="120" width="12" height="15" rx="2.5" fill="#2a2a26" />
      <path d="M45 99L60 107 75 99 60 113Z" fill={sc} />
    </svg>
  );
}
