"use client";

import { create } from "zustand";
import { supabase } from "@/lib/supabase/client";
import { TABLES, InvoicesRow, InvoiceItemsRow } from "@/lib/supabase/tables";
import {
  InvoiceCreateSchema,
  InvoiceCreateInput,
} from "@/lib/schemas/invoice";

interface InvoiceWithItems extends InvoicesRow {
  items: InvoiceItemsRow[];
}

interface InvoicesState {
  invoices: InvoiceWithItems[];
  currentInvoice: InvoiceWithItems | null;
  loading: boolean;
  error: string | null;
  creating: boolean;
  fetchInvoices: (userId: string) => Promise<void>;
  fetchInvoice: (invoiceId: string) => Promise<void>;
  createInvoice: (
    input: InvoiceCreateInput,
    userId: string,
  ) => Promise<{ error: string | null; invoiceId: string | null }>;
  clearCurrentInvoice: () => void;
  clearError: () => void;
}

export const useInvoicesStore = create<InvoicesState>((set, get) => ({
  invoices: [],
  currentInvoice: null,
  loading: false,
  error: null,
  creating: false,

  fetchInvoices: async (userId: string) => {
    set({ loading: true, error: null });
    try {
      const { data: invoicesData, error: invoicesError } = await supabase
        .from(TABLES.invoices)
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (invoicesError) {
        set({ loading: false, error: invoicesError.message });
        return;
      }

      const invoices = invoicesData as InvoicesRow[];
      const invoicesWithItems: InvoiceWithItems[] = [];

      for (const invoice of invoices) {
        const { data: itemsData, error: itemsError } = await supabase
          .from(TABLES.invoice_items)
          .select("*")
          .eq("invoice_id", invoice.id);

        if (itemsError) {
          set({ loading: false, error: itemsError.message });
          return;
        }

        invoicesWithItems.push({
          ...invoice,
          items: itemsData as InvoiceItemsRow[],
        });
      }

      set({ invoices: invoicesWithItems, loading: false });
    } catch (e: unknown) {
      const message =
        e instanceof Error ? e.message : "Erreur lors du chargement des devis";
      set({ loading: false, error: message });
    }
  },

  fetchInvoice: async (invoiceId: string) => {
    set({ loading: true, error: null, currentInvoice: null });
    try {
      const { data: invoiceData, error: invoiceError } = await supabase
        .from(TABLES.invoices)
        .select("*")
        .eq("id", invoiceId)
        .single();

      if (invoiceError) {
        set({ loading: false, error: invoiceError.message });
        return;
      }

      const invoice = invoiceData as InvoicesRow;

      const { data: itemsData, error: itemsError } = await supabase
        .from(TABLES.invoice_items)
        .select("*")
        .eq("invoice_id", invoiceId);

      if (itemsError) {
        set({ loading: false, error: itemsError.message });
        return;
      }

      const invoiceWithItems: InvoiceWithItems = {
        ...invoice,
        items: itemsData as InvoiceItemsRow[],
      };

      set({ currentInvoice: invoiceWithItems, loading: false });
    } catch (e: unknown) {
      const message =
        e instanceof Error
          ? e.message
          : "Erreur lors du chargement du devis";
      set({ loading: false, error: message });
    }
  },

  createInvoice: async (input: InvoiceCreateInput, userId: string) => {
    set({ creating: true, error: null });
    try {
      const parsed = InvoiceCreateSchema.safeParse(input);
      if (!parsed.success) {
        const messages = parsed.error.issues.map(
          (issue: { message: string }) => issue.message,
        );
        set({ creating: false, error: messages.join(", ") });
        return { error: messages.join(", "), invoiceId: null };
      }

      const { client_name, client_address, items } = parsed.data;

      // Calculate totals from items
      const total_ht = items.reduce(
        (sum: number, item: { unit_price: number; quantity: number }) =>
          sum + item.unit_price * item.quantity,
        0,
      );
      const tva = Math.round(total_ht * 0.2 * 100) / 100;
      const total_ttc = total_ht + tva;

      // Insert the invoice
      const { data: invoiceData, error: invoiceError } = await supabase
        .from(TABLES.invoices)
        .insert({
          user_id: userId,
          client_name,
          client_address: client_address ?? null,
          total_ht: Math.round(total_ht * 100) / 100,
          tva,
          total_ttc: Math.round(total_ttc * 100) / 100,
        })
        .select()
        .single();

      if (invoiceError) {
        set({ creating: false, error: invoiceError.message });
        return { error: invoiceError.message, invoiceId: null };
      }

      const invoice = invoiceData as InvoicesRow;

      // Insert invoice items
      const itemsToInsert = items.map(
        (item: { service_name: string; unit_price: number; quantity: number }) => ({
          invoice_id: invoice.id,
          service_name: item.service_name,
          unit_price: item.unit_price,
          quantity: item.quantity,
          total: Math.round(item.unit_price * item.quantity * 100) / 100,
        }),
      );

      const { error: itemsError } = await supabase
        .from(TABLES.invoice_items)
        .insert(itemsToInsert);

      if (itemsError) {
        // Clean up the invoice if items insertion fails
        await supabase.from(TABLES.invoices).delete().eq("id", invoice.id);
        set({ creating: false, error: itemsError.message });
        return { error: itemsError.message, invoiceId: null };
      }

      // Refetch invoices to update the list
      const { fetchInvoices } = get();
      await fetchInvoices(userId);

      set({ creating: false });
      return { error: null, invoiceId: invoice.id };
    } catch (e: unknown) {
      const message =
        e instanceof Error
          ? e.message
          : "Erreur lors de la création du devis";
      set({ creating: false, error: message });
      return { error: message, invoiceId: null };
    }
  },

  clearCurrentInvoice: () => {
    set({ currentInvoice: null });
  },

  clearError: () => {
    set({ error: null });
  },
}));
