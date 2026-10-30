import type { Page } from "../../types";

const ITEMS: { id: Page; icon: string; label: string }[] = [
  { id: "dash", icon: "🏠", label: "Dashboard" },
  { id: "trk", icon: "📋", label: "Order Tracker" },
  { id: "rep", icon: "📊", label: "Reports" },
  { id: "set", icon: "⚙️", label: "Settings" },
];

interface SidebarProps {
  page: Page;
  onNavigate: (page: Page) => void;
}

export function Sidebar({ page, onNavigate }: SidebarProps) {
  return (
    <nav className="sidebar" aria-label="Main navigation">
      <div className="logo">🌿 Actinobaktere</div>
      {ITEMS.map((it) => (
        <button
          key={it.id}
          className={page === it.id ? "on" : ""}
          aria-current={page === it.id ? "page" : undefined}
          onClick={() => onNavigate(it.id)}
        >
          <span>{it.icon}</span>
          {it.label}
        </button>
      ))}
    </nav>
  );
}
