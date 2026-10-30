import { useState } from "react";
import { useStore } from "../../context/storeContext";
import { useUI } from "../../context/uiContext";
import { Chip } from "../ui/Chip";

export function ServicesCard() {
  const { data, toggleService, addService } = useStore();
  const { toast } = useUI();
  const [name, setName] = useState("");

  const add = async () => {
    const n = name.trim();
    if (!n) return toast("Service name is required", false);
    if (data.services.some((s) => s.n.toLowerCase() === n.toLowerCase()))
      return toast("Service already exists", false);
    if (await addService(n)) setName("");
    else toast("Could not save. Please try again.", false);
  };

  const toggle = async (i: number) => {
    if (!(await toggleService(i)))
      toast("Could not save. Please try again.", false);
  };

  return (
    <div className="card">
      <h2>Manage Services</h2>
      {data.services.map((s, i) => (
        <div className="li" key={s.n}>
          <span>
            {s.n} {!s.active && <Chip tone="mut">Inactive</Chip>}
          </span>
          <button className="btn sm s" onClick={() => void toggle(i)}>
            {s.active ? "Deactivate" : "Activate"}
          </button>
        </div>
      ))}
      <div className="row" style={{ marginTop: 10 }}>
        <input
          placeholder="New service name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <button className="btn sm" onClick={add}>
          Add
        </button>
      </div>
      <small style={{ color: "var(--mu)" }}>
        Deactivating a service does not remove the history of past orders.
        Renaming: coming in a later phase.
      </small>
    </div>
  );
}
