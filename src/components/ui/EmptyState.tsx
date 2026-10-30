import type { ReactNode } from "react";
import { Mascot } from "./Mascot";

interface EmptyStateProps {
  children: ReactNode;
  /** Show the brown mascot above the message (width in px). */
  mascot?: number;
}

export function EmptyState({ children, mascot }: EmptyStateProps) {
  return (
    <div className="empty">
      {mascot ? <Mascot width={mascot} variant="b" /> : null}
      {children}
    </div>
  );
}
