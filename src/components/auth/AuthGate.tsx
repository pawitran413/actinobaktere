import type { ReactNode } from "react";
import { useAuth } from "../../context/authContext";
import { LoginPage } from "./LoginPage";

/** Shows the login page until there is a session. */
export function AuthGate({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  if (loading)
    return (
      <div className="card" style={{ maxWidth: 380, margin: "12vh auto 0" }}>
        Loading…
      </div>
    );
  return session ? <>{children}</> : <LoginPage />;
}
