import { useState, type ReactNode } from "react";
import type { Page } from "./types";
import { Sidebar } from "./components/layout/Sidebar";
import { Dashboard } from "./components/dashboard/Dashboard";
import { OrderTracker } from "./components/orders/OrderTracker";
import { ModalHost } from "./components/orders/ModalHost";
import { Reports } from "./components/reports/Reports";
import { Settings } from "./components/settings/Settings";
import { AuthGate } from "./components/auth/AuthGate";
import { DecoRow, FloatingDeco } from "./components/ui/Decorations";
import { Toast } from "./components/ui/Toast";
import { AuthProvider } from "./context/AuthProvider";
import { StoreProvider } from "./context/StoreProvider";
import { UIProvider } from "./context/UIProvider";

const PAGES: Record<Page, () => ReactNode> = {
  dash: () => <Dashboard />,
  trk: () => <OrderTracker />,
  rep: () => <Reports />,
  set: () => <Settings />,
};

/** The app itself. Only rendered after login, so data is loaded per session. */
function Shell() {
  const [page, setPage] = useState<Page>("dash");

  const navigate = (p: Page) => {
    setPage(p);
    window.scrollTo(0, 0);
  };

  return (
    <StoreProvider>
      <UIProvider>
        <Sidebar page={page} onNavigate={navigate} />
        <main>
          {PAGES[page]()}
          <DecoRow />
        </main>
        <FloatingDeco />
        <ModalHost />
        <Toast />
      </UIProvider>
    </StoreProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AuthGate>
        <Shell />
      </AuthGate>
    </AuthProvider>
  );
}
