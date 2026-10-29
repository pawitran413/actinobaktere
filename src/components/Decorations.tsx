import { Mascot } from "./Mascot";

function Face({ cx, cy, sc = 1 }: { cx: number; cy: number; sc?: number }) {
  return (
    <g>
      <circle cx={cx - 6 * sc} cy={cy} r={2 * sc} fill="#3e2415" />
      <circle cx={cx + 6 * sc} cy={cy} r={2 * sc} fill="#3e2415" />
      <path
        d={`M${cx - 3 * sc} ${cy + 4 * sc}Q${cx} ${cy + 7.5 * sc} ${cx + 3 * sc} ${cy + 4 * sc}`}
        stroke="#3e2415"
        strokeWidth={1.6 * sc}
        fill="none"
        strokeLinecap="round"
      />
      <circle
        cx={cx - 10 * sc}
        cy={cy + 4 * sc}
        r={2.6 * sc}
        fill="#f08f7a"
        opacity={0.7}
      />
      <circle
        cx={cx + 10 * sc}
        cy={cy + 4 * sc}
        r={2.6 * sc}
        fill="#f08f7a"
        opacity={0.7}
      />
    </g>
  );
}

const Sprout = () => (
  <svg viewBox="0 0 60 70">
    <path d="M30 34C30 22 24 14 12 12C12 24 18 32 30 34Z" fill="#6b7d2c" />
    <path d="M30 30C30 18 38 10 50 8C50 22 42 30 30 30Z" fill="#8fbf78" />
    <rect x="28.5" y="28" width="3" height="10" fill="#5f7026" />
    <ellipse cx="30" cy="52" rx="19" ry="16" fill="#a8cf8e" />
    <Face cx={30} cy={51} />
  </svg>
);

const Mush = () => (
  <svg viewBox="0 0 60 70">
    <path d="M5 34C5 12 55 12 55 34Z" fill="#5c3a21" />
    <circle cx="19" cy="25" r="4" fill="#f4ead2" />
    <circle cx="34" cy="21" r="3.2" fill="#f4ead2" />
    <circle cx="45" cy="29" r="3" fill="#f4ead2" />
    <rect x="17" y="33" width="26" height="28" rx="12" fill="#f4ead2" />
    <Face cx={30} cy={46} />
    <ellipse cx="30" cy="64" rx="14" ry="3" fill="#6b7d2c" opacity={0.5} />
  </svg>
);

const Clover = () => (
  <svg viewBox="0 0 60 70">
    <g fill="#6b7d2c">
      <circle cx="30" cy="16" r="12" />
      <circle cx="16" cy="30" r="12" />
      <circle cx="44" cy="30" r="12" />
      <circle cx="30" cy="44" r="12" />
    </g>
    <circle cx="30" cy="30" r="9" fill="#a8cf8e" />
    <Face cx={30} cy={28} sc={0.8} />
    <path
      d="M30 54Q26 64 34 68"
      stroke="#5f7026"
      strokeWidth={3}
      fill="none"
      strokeLinecap="round"
    />
  </svg>
);

const Leaf = () => (
  <svg viewBox="0 0 60 70">
    <path d="M30 4C56 18 56 52 30 64C4 52 4 18 30 4Z" fill="#8fbf78" />
    <path d="M30 8V66" stroke="#5f7026" strokeWidth={2} opacity={0.5} />
    <Face cx={30} cy={36} />
  </svg>
);

const Choc = () => (
  <svg viewBox="0 0 60 70">
    <rect x="10" y="8" width="40" height="52" rx="10" fill="#5c3a21" />
    <path d="M10 28H50M10 44H50M30 8V60" stroke="#4a2a18" strokeWidth={2} />
    <Face cx={30} cy={34} />
    <circle cx="46" cy="14" r="3" fill="#a8cf8e" />
  </svg>
);

export type CharKind =
  | "sprout"
  | "mush"
  | "clover"
  | "leaf"
  | "choc"
  | "mg"
  | "mb";

export function Char({ kind }: { kind: CharKind }) {
  if (kind === "mg") return <Mascot width={60} variant="g" />;
  if (kind === "mb") return <Mascot width={60} variant="b" />;
  return {
    sprout: <Sprout />,
    mush: <Mush />,
    clover: <Clover />,
    leaf: <Leaf />,
    choc: <Choc />,
  }[kind];
}

const DECO: [CharKind, number, number, number, number, number][] = [
  ["mg", 80, 70, 64, 8, 0],
  ["sprout", 2, 18, 56, -8, -1],
  ["mush", 93, 34, 52, 10, -2],
  ["clover", 1, 48, 54, -10, -3],
  ["mb", 88, 60, 64, -6, -1.5],
  ["leaf", 4, 76, 48, 12, -4],
  ["choc", 92, 84, 50, -8, -2.5],
  ["sprout", 52, 70, 44, 6, -3.5],
  ["mush", 30, 62, 42, -12, -5],
  ["clover", 66, 66, 46, 8, -1],
];

export function DecoBackground() {
  return (
    <div id="deco" aria-hidden="true">
      {DECO.map(([kind, left, top, w, rot, delay], i) => (
        <div
          key={i}
          className="d"
          style={{
            left: `${left}%`,
            top: `${top}%`,
            width: `${w}px`,
            ["--r" as string]: `${rot}deg`,
            animationDelay: `${delay}s`,
            transform: `rotate(${rot}deg)`,
          }}
        >
          <Char kind={kind} />
        </div>
      ))}
    </div>
  );
}

const ROW: CharKind[] = [
  "sprout",
  "mush",
  "mg",
  "clover",
  "choc",
  "leaf",
  "mb",
  "sprout",
  "mush",
];

export function DecoRow() {
  return (
    <div className="decorow" aria-hidden="true">
      {ROW.map((k, i) => (
        <div className="d" key={i}>
          <Char kind={k} />
        </div>
      ))}
    </div>
  );
}
