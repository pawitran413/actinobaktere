import { useCallback, useEffect, useState, type ReactNode } from "react";
import * as api from "../lib/api";
import { StoreContext, type Store } from "./storeContext";
import type { AppData } from "../types";

function StatusScreen({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="card" style={{ maxWidth: 380, margin: "12vh auto 0" }}>
      <p>{message}</p>
      {onRetry && (
        <button className="btn" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setData(await api.fetchAppData());
      setLoadError(null);
    } catch (e) {
      console.error(e);
      setLoadError(e instanceof Error ? e.message : "Unknown error");
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  /** Run a write; on success re-read everything so the UI always shows what the database holds. */
  const run = async (op: () => Promise<void>): Promise<boolean> => {
    try {
      await op();
    } catch (e) {
      console.error(e);
      return false;
    }
    await reload();
    return true;
  };

  if (!data) {
    return loadError ? (
      <StatusScreen
        message={`Could not load data: ${loadError}`}
        onRetry={() => void reload()}
      />
    ) : (
      <StatusScreen message="Loading…" />
    );
  }

  const store: Store = {
    data,
    saveOrder: (id, v) => run(() => api.saveOrder(id, v)),
    deleteOrder: (id) => run(() => api.deleteOrder(id)),
    setWorkStatus: (id, ws) => run(() => api.setWorkStatus(id, ws)),
    addRevision: (id, date, newDeadline, resetStatus) =>
      run(() => api.addRevision(id, date, newDeadline, resetStatus)),
    toggleService: (index) => {
      const s = data.services[index];
      return s
        ? run(() => api.setServiceActive(s.id, !s.active))
        : Promise.resolve(false);
    },
    addService: (name) => run(() => api.addService(name)),
    resetAll: () => run(() => api.deleteAllOrders()),
  };

  return (
    <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
  );
}
