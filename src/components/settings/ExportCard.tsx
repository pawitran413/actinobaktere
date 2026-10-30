import { useStore } from "../../context/storeContext";
import { useUI } from "../../context/uiContext";
import { downloadCsv } from "../../lib/download";
import { buildAllOrdersCsvRows } from "../../lib/reports";

export function ExportCard() {
  const { data } = useStore();
  const { toast } = useUI();

  return (
    <div className="card">
      <h2>Export Excel/CSV</h2>
      <p>
        Export all orders as a CSV file (opens in Excel). A CSV is a flat
        report, not a full backup.
      </p>
      <button
        className="btn"
        onClick={() =>
          toast(
            "File downloaded: " +
              downloadCsv(buildAllOrdersCsvRows(data), "all-orders"),
          )
        }
      >
        Export All Orders
      </button>
    </div>
  );
}
