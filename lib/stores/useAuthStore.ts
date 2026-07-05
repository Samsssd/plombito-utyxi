"use client";

import { create } from "zustand";
import { supabase } from "@/lib/supabase/client";
import { TABLES, UsersRow } from "@/lib/supabase/tables";

type AuthState = {
  user: UsersRow | null;
  session: import("@supabase/supabase-js").Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set, get) => {
  const upsertProfile = async (userId: string, email: string | null, fullName: string | null) => {
    const { error } = await supabase
      .from(TABLES.users)
      .upsert(
        { id: userId, email, full_name: fullName },
        { onConflict: "id" }
      );
    if (error) {
      console.error("Failed to upsert user profile:", error.message);
    }
  };

  const bootstrapSession = async (session: import("@supabase/supabase-js").Session | null) => {
    if (!session?.user) {
      set({ user: null, session: null, loading: false });
      return;
    }

    const userId = session.user.id;
    const email = session.user.email ?? null;
    const fullName = session.user.user_metadata?.full_name ?? null;

    await upsertProfile(userId, email, fullName);

    const { data: profile, error } = await supabase
      .from(TABLES.users)
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      console.error("Failed to fetch user profile:", error.message);
      set({ user: null, session, loading: false });
      return;
    }

    set({
      user: profile ?? {
        id: userId,
        email: email,
        full_name: fullName,
        avatar_url: null,
        created_at: new Date().toISOString(),
      },
      session,
      loading: false,
    });
  };

  // Bootstrap on store creation
  supabase.auth.getSession().then(({ data: { session } }) => {
    bootstrapSession(session);
  });

  supabase.auth.onAuthStateChange((_event, session) => {
    bootstrapSession(session);
  });

  return {
    user: null,
    session: null,
    loading: true,

    signIn: async (email: string, password: string) => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        return { error: error.message };
      }
      await bootstrapSession(data.session);
      return { error: null };
    },

    signUp: async (email: string, password: string, fullName: string) => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      if (error) {
        return { error: error.message };
      }
      // email confirmation disabled, session should be available immediately
      if (data.session) {
        await bootstrapSession(data.session);
      }
      return { error: null };
    },

    signOut: async () => {
      await supabase.auth.signOut();
      set({ user: null, session: null, loading: false });
    },
  };
});
