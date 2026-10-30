import { Mascot } from "../ui/Mascot";

export function SecretCodeCard() {
  return (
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
          Placeholder for a later phase. A secure secret code needs a server; it
          cannot be done in the frontend alone.
        </small>
      </p>
    </div>
  );
}
