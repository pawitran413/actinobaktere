import { useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../services/supabase";
import { AuthContext, type Auth } from "./authContext";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) =>
      setSession(s),
    );
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const value: Auth = {
    session,
    loading,
    signIn: async (email, password) => {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      return error ? error.message : null;
    },
    signOut: async () => {
      await supabase.auth.signOut();
    },
    changePassword: async (oldPassword, newPassword) => {
      const email = session?.user.email;
      if (!email) return "You are not signed in.";
      const check = await supabase.auth.signInWithPassword({
        email,
        password: oldPassword,
      });
      if (check.error) return "The old code is incorrect.";
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      return error ? error.message : null;
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
