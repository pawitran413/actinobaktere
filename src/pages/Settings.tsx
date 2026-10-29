import { useState, useRef } from "react";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { Chip } from "../components/Chips";
import { Mascot } from "../components/Mascot";
import { empty, migrate } from "../data";
import type { DataState } from "../types";

export function Settings() {
  const { state, commit } = useData();
  const { toast } = useToast();
  const [newService, setNewService] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const toggleService = (i: number) => {
    const next = {
      ...state,
      services: state.services.map((s, idx) =>
        idx === i ? { ...s, active: !s.active } : s,
      ),
    };
    commit(next);
  };

  const addService = () => {
    const n = newService.trim();
    if (!n) return toast("Service name is required", false);
    if (state.services.some((s) => s.n.toLowerCase() === n.toLowerCase()))
      return toast("Service already exists", false);
    commit({ ...state, services: [...state.services, { n, active: true }] });
    setNewService("");
  };

  const download = (data: string, name: string, type: string) => {
    const blob = new Blob([data], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    toast("File downloaded: " + name);
  };

  const handleRestore = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const d: DataState = migrate(JSON.parse(text));
      if (!d.orders) throw 0;
      const idO = new Set(state.orders.map((o) => o.id));
      const idP = new Set(state.payments.map((p) => p.id));
      const newOrders = d.orders.filter((o) => !idO.has(o.id));
      const newPayments = (d.payments || []).filter((p) => !idP.has(p.id));
      if (
        !confirm(
          `Add ${newOrders.length} missing orders and ${newPayments.length} missing payments? Your current data will not be overwritten.`,
        )
      )
        return;
      const mergedServices = [...state.services];
      (d.services || []).forEach((s) => {
        if (!mergedServices.some((x) => x.n === s.n)) mergedServices.push(s);
      });
      commit({
        ...state,
        orders: [...state.orders, ...newOrders],
        payments: [...state.payments, ...newPayments],
        services: mergedServices,
      });
      toast("Restore complete");
    } catch {
      toast("Invalid backup file", false);
    }
  };

  const exportAllOrdersCSV = () => {
    const rows = [
      [
        "Order Date",
        "Name",
        "WhatsApp",
        "Services",
        "Total Price",
        "Deadline",
        "Payment",
        "Payment Date",
        "Work Status",
        "Approval",
      ],
      ...state.orders.map((o) => [
        o.od,
        o.name,
        o.wa,
        o.svc.join("; "),
        o.price,
        o.dl,
        o.pay,
        o.pd,
        o.ws,
        o.appr ? "Yes" : "No",
      ]),
    ];
    const csv =
      "\ufeff" +
      rows
        .map((r) =>
          r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","),
        )
        .join("\n");
    download(csv, "all-orders.csv", "text/csv");
  };

  return (
    <>
      <h1 style={{ marginBottom: "12px" }}>Settings</h1>
      <div className="grid g2">
        <div className="card">
          <h2>Manage Services</h2>
          {state.services.map((s, i) => (
            <div className="li" key={s.n}>
              <span>
                {s.n} {!s.active && <Chip cls="mut">Inactive</Chip>}
              </span>
              <button className="btn sm s" onClick={() => toggleService(i)}>
                {s.active ? "Deactivate" : "Activate"}
              </button>
            </div>
          ))}
          <div className="row" style={{ marginTop: "10px" }}>
            <input
              value={newService}
              onChange={(e) => setNewService(e.target.value)}
              placeholder="New service name"
            />
            <button className="btn sm" onClick={addService}>
              Add
            </button>
          </div>
          <small style={{ color: "var(--mu)" }}>
            Deactivating a service does not remove the history of past orders.
            Renaming: coming in a later phase.
          </small>
        </div>

        <div className="card">
          <h2>Data Backup</h2>
          <p>
            Download all your data (orders, payments, revisions, services) as a
            JSON file. This is a manual file on your device, not an automatic
            online backup.
          </p>
          <div className="row">
            <button
              className="btn"
              onClick={() =>
                download(
                  JSON.stringify(state, null, 1),
                  "backup-actinobaktere.json",
                  "application/json",
                )
              }
            >
              Download Backup
            </button>
            <label className="btn s" style={{ margin: 0, cursor: "pointer" }}>
              Restore from File
              <input
                ref={fileRef}
                type="file"
                accept=".json"
                hidden
                onChange={(e) => handleRestore(e.target.files?.[0])}
              />
            </label>
          </div>
          <small style={{ color: "var(--mu)" }}>
            Restoring only adds data that is missing; it does not overwrite your
            current data.
          </small>
          <div style={{ marginTop: "10px" }}>
            <button
              className="btn r sm"
              onClick={() => {
                if (
                  confirm(
                    "Delete ALL data (orders, payments, revisions)? This cannot be undone. Download a backup first if you need one.",
                  )
                ) {
                  commit(empty());
                  toast("All data deleted");
                }
              }}
            >
              Delete All Data
            </button>
          </div>
        </div>

        <div className="card">
          <h2>Export Excel/CSV</h2>
          <p>
            Export all orders as a CSV file (opens in Excel). A CSV is a flat
            report, not a full backup.
          </p>
          <button className="btn" onClick={exportAllOrdersCSV}>
            Export All Orders
          </button>
        </div>

        <div className="card">
          <h2>Change Secret Code</h2>
          <p>
            <Mascot width={60} variant="b" />
          </p>
          <input disabled placeholder="Old code" />{" "}
          <input disabled placeholder="New code" />{" "}
          <button className="btn" disabled>
            Save
          </button>
          <p>
            <small style={{ color: "var(--mu)" }}>
              Placeholder for a later phase. A secure secret code needs a
              server; it cannot be done in the frontend alone.
            </small>
          </p>
        </div>
      </div>
    </>
  );
}
