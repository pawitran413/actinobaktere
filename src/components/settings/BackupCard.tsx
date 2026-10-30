import type { AppData } from "../../types";
import { useStore } from "../../context/storeContext";
import { useUI } from "../../context/uiContext";
import { downloadFile } from "../../lib/download";
import { migrateData } from "../../lib/storage";

export function BackupCard() {
  const { data, mergeBackup, resetAll } = useStore();
  const { toast } = useUI();

  const backup = () => {
    const name = "backup-actinobaktere.json";
    downloadFile(JSON.stringify(data, null, 1), name, "application/json");
    toast("File downloaded: " + name);
  };

  const restore = async (file?: File) => {
    if (!file) return;
    try {
      const parsed = migrateData(JSON.parse(await file.text()) as AppData);
      if (!Array.isArray(parsed.orders)) throw new Error("invalid");

      const orderIds = new Set(data.orders.map((o) => o.id));
      const paymentIds = new Set(data.payments.map((p) => p.id));
      const newOrders = parsed.orders.filter((o) => !orderIds.has(o.id));
      const newPayments = parsed.payments.filter((p) => !paymentIds.has(p.id));

      if (
        !confirm(
          `Add ${newOrders.length} missing orders and ${newPayments.length} missing payments? Your current data will not be overwritten.`,
        )
      )
        return;
      mergeBackup(newOrders, newPayments, parsed.services);
      toast("Restore complete");
    } catch {
      toast("Invalid backup file", false);
    }
  };

  const deleteAll = () => {
    if (
      confirm(
        "Delete ALL data (orders, payments, revisions)? This cannot be undone. Download a backup first if you need one.",
      )
    ) {
      resetAll();
      toast("All data deleted");
    }
  };

  return (
    <div className="card">
      <h2>Data Backup</h2>
      <p>
        Download all your data (orders, payments, revisions, services) as a JSON
        file. This is a manual file on your device, not an automatic online
        backup.
      </p>
      <div className="row">
        <button className="btn" onClick={backup}>
          Download Backup
        </button>
        <label className="btn s" style={{ margin: 0, cursor: "pointer" }}>
          Restore from File
          <input
            type="file"
            accept=".json"
            hidden
            onChange={(e) => {
              void restore(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
      </div>
      <small style={{ color: "var(--mu)" }}>
        Restoring only adds data that is missing; it does not overwrite your
        current data.
      </small>
      <div style={{ marginTop: 10 }}>
        <button className="btn r sm" onClick={deleteAll}>
          Delete All Data
        </button>
      </div>
    </div>
  );
}
