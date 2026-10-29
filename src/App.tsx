import { useMemo, useState } from "react";
import { DataProvider } from "./context/DataContext";
import { ToastProvider } from "./context/ToastContext";
import { ModalContext } from "./context/ModalContext";
import { Sidebar } from "./components/Sidebar";
import { DecoBackground, DecoRow } from "./components/Decorations";
import { ModalHost } from "./modals/ModalHost";
import { Dashboard } from "./pages/Dashboard";
import { OrderTracker } from "./pages/OrderTracker";
import { Reports } from "./pages/Reports";
import { Settings } from "./pages/Settings";
import type { Page, ModalState } from "./types";
import "./styles.css"

export default function App() {
  const [page, setPage] = useState<Page>("dash");
  const [modal, setModal] = useState<ModalState>({ type: "none" });

  const actions = useMemo(
    () => ({
      openView: (id: number) => setModal({ type: "view", orderId: id }),
      openEdit: (id?: number) => setModal({ type: "edit", orderId: id }),
      openRevision: (id: number) => setModal({ type: "revision", orderId: id }),
      close: () => setModal({ type: "none" }),
    }),
    [],
  );

  return (
    <DataProvider>
      <ToastProvider>
        <ModalContext.Provider value={actions}>
          <Sidebar
            page={page}
            onNavigate={(p) => {
              setPage(p);
              window.scrollTo(0, 0);
            }}
          />
          <main id="app">
            {page === "dash" && <Dashboard />}
            {page === "trk" && <OrderTracker />}
            {page === "rep" && <Reports />}
            {page === "set" && <Settings />}
            <DecoRow />
          </main>
          <DecoBackground />
          <ModalHost modal={modal} setModal={setModal} />
        </ModalContext.Provider>
      </ToastProvider>
    </DataProvider>
  );
}
