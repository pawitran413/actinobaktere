import type { Page } from "../types";

const ITEMS: [Page, string, string][] = [
  ["dash", "🏠", "Dashboard"],
  ["trk", "📋", "Order Tracker"],
  ["rep", "📊", "Reports"],
  ["set", "⚙️", "Settings"],
];

export function Sidebar({
  page,
  onNavigate,
}: {
  page: Page;
  onNavigate: (p: Page) => void;
}) {
  return (
    <nav id="side" aria-label="Main navigation">
      <div className="logo">🌿 Actinobaktere</div>
      {ITEMS.map(([p, icon, label]) => (
        <button
          key={p}
          className={page === p ? "on" : ""}
          onClick={() => onNavigate(p)}
          aria-current={page === p ? "page" : undefined}
        >
          <span>{icon}</span>
          {label}
        </button>
      ))}
    </nav>
  );
}
