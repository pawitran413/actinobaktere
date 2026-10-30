import { useState } from "react";
import { useAuth } from "../../context/authContext";
import { useUI } from "../../context/uiContext";
import { Mascot } from "../ui/Mascot";

export function SecretCodeCard() {
  const { changePassword, signOut } = useAuth();
  const { toast } = useUI();
  const [oldCode, setOldCode] = useState("");
  const [newCode, setNewCode] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!oldCode || newCode.length < 8)
      return toast(
        "Enter your old code and a new code of at least 8 characters",
        false,
      );
    setBusy(true);
    const err = await changePassword(oldCode, newCode);
    setBusy(false);
    if (err) return toast(err, false);
    setOldCode("");
    setNewCode("");
    toast("Secret code changed");
  };

  return (
    <div className="card">
      <h2>Change Secret Code</h2>
      <p>
        <Mascot width={60} variant="b" />
      </p>
      <input
        type="password"
        placeholder="Old code"
        autoComplete="current-password"
        value={oldCode}
        onChange={(e) => setOldCode(e.target.value)}
      />{" "}
      <input
        type="password"
        placeholder="New code"
        autoComplete="new-password"
        value={newCode}
        onChange={(e) => setNewCode(e.target.value)}
      />{" "}
      <button className="btn" disabled={busy} onClick={() => void save()}>
        Save
      </button>{" "}
      <button className="btn s" onClick={() => void signOut()}>
        Log out
      </button>
      <p>
        <small style={{ color: "var(--mu)" }}>
          The secret code is your login password (at least 8 characters).
        </small>
      </p>
    </div>
  );
}
