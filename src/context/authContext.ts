import { createContext, useContext } from "react";
import type { Session } from "@supabase/supabase-js";

export interface Auth {
  session: Session | null;
  /** True until the first session check has finished. */
  loading: boolean;
  /** Resolves to an error message, or null on success. */
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  /** Verifies the old password, then sets the new one. Resolves to an error message, or null. */
  changePassword: (
    oldPassword: string,
    newPassword: string,
  ) => Promise<string | null>;
}

export const AuthContext = createContext<Auth | null>(null);

export function useAuth(): Auth {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
