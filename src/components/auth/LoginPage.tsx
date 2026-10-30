import { useState } from "react";
import { useAuth } from "../../context/authContext";
import { Mascot } from "../ui/Mascot";

export function LoginPage() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }
    setBusy(true);
    setError("");
    const err = await signIn(email, password);
    if (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <div style={{ maxWidth: 380, margin: "12vh auto 0", padding: 16 }}>
      <form
        className="card"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <div style={{ textAlign: "center" }}>
          <Mascot width={90} />
        </div>
        <h2 style={{ textAlign: "center" }}>Actinobaktere</h2>

        <label htmlFor="login_email">Email</label>
        <input
          id="login_email"
          type="email"
          autoComplete="username"
          style={{ width: "100%" }}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label htmlFor="login_password">Password</label>
        <input
          id="login_password"
          type="password"
          autoComplete="current-password"
          style={{ width: "100%" }}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <div className="err">{error}</div>

        <div className="row" style={{ marginTop: 14 }}>
          <button className="btn" type="submit" disabled={busy}>
            {busy ? "Signing in…" : "Log in"}
          </button>
        </div>
      </form>
    </div>
  );
}
