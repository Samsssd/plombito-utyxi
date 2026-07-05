import { create } from "zustand";
import { supabase } from "@/lib/supabase/client";
import { TABLES, ServicesRow } from "@/lib/supabase/tables";

export interface UseServicesStoreState {
  services: ServicesRow[] | null;
  loading: boolean;
  error: string | null;
  fetchServices: () => Promise<void>;
  clearError: () => void;
}

export const useServicesStore = create<UseServicesStoreState>((set, get) => ({
  services: null,
  loading: false,
  error: null,

  fetchServices: async () => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase
        .from(TABLES.services)
        .select("*")
        .order("name");

      if (error) {
        set({ error: error.message, loading: false, services: null });
        return;
      }

      set({ services: data as ServicesRow[], loading: false });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Erreur lors du chargement des prestations";
      set({ error: message, loading: false, services: null });
    }
  },

  clearError: () => set({ error: null }),
}));
