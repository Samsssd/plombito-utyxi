"use server";

import { supabase } from "@/lib/supabase/client";
import { TABLES, InvoicesRow, InvoiceItemsRow } from "@/lib/supabase/tables";
import { InvoiceCreateSchema, InvoiceCreateInput, InvoiceItemInputSchema, InvoiceItemInput } from "@/lib/schemas/invoice";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export async function createInvoiceAction(
  input: InvoiceCreateInput,
  userId: string
): Promise<{ error: string | null; invoice: InvoicesRow | null }> {
  try {
    const parsed = InvoiceCreateSchema.safeParse(input);
    if (!parsed.success) {
      const messages = parsed.error.issues.map((i: z.ZodIssue) => i.message);
      return { error: messages.join(", "), invoice: null };
    }

    const { client_name, client_address, items } = parsed.data;

    const itemsParsed = items.map((item: InvoiceItemInput) => {
      const r = InvoiceItemInputSchema.safeParse(item);
      if (!r.success) {
        throw new Error(
          r.error.issues.map((i: z.ZodIssue) => i.message).join(", ")
        );
      }
      return r.data;
    });

    const total_ht = itemsParsed.reduce(
      (acc: number, item: InvoiceItemInput) =>
        acc + item.unit_price * item.quantity,
      0
    );
    const tva = Math.round(total_ht * 0.2 * 100) / 100;
    const total_ttc = total_ht + tva;

    const { data: invoice, error: invoiceError } = await supabase
      .from(TABLES.invoices)
      .insert({
        user_id: userId,
        client_name,
        client_address: client_address ?? null,
        total_ht,
        tva,
        total_ttc,
      })
      .select()
      .single();

    if (invoiceError) {
      return { error: invoiceError.message, invoice: null };
    }

    const invoiceItems = itemsParsed.map(
      (item: InvoiceItemInput, index: number) => ({
        invoice_id: invoice.id,
        service_name: item.service_name,
        unit_price: item.unit_price,
        quantity: item.quantity,
        total: item.unit_price * item.quantity,
      })
    );

    const { error: itemsError } = await supabase
      .from(TABLES.invoice_items)
      .insert(invoiceItems);

    if (itemsError) {
      await supabase.from(TABLES.invoices).delete().eq("id", invoice.id);
      return { error: itemsError.message, invoice: null };
    }

    revalidatePath("/invoices");
    return { error: null, invoice };
  } catch (e: unknown) {
    const message =
      e instanceof Error ? e.message : "Une erreur inattendue est survenue";
    return { error: message, invoice: null };
  }
}

export async function updateInvoiceAction(
  invoiceId: string,
  input: InvoiceCreateInput,
  userId: string
): Promise<{ error: string | null; invoice: InvoicesRow | null }> {
  try {
    const parsed = InvoiceCreateSchema.safeParse(input);
    if (!parsed.success) {
      const messages = parsed.error.issues.map((i: z.ZodIssue) => i.message);
      return { error: messages.join(", "), invoice: null };
    }

    const { client_name, client_address, items } = parsed.data;

    const itemsParsed = items.map((item: InvoiceItemInput) => {
      const r = InvoiceItemInputSchema.safeParse(item);
      if (!r.success) {
        throw new Error(
          r.error.issues.map((i: z.ZodIssue) => i.message).join(", ")
        );
      }
      return r.data;
    });

    const total_ht = itemsParsed.reduce(
      (acc: number, item: InvoiceItemInput) =>
        acc + item.unit_price * item.quantity,
      0
    );
    const tva = Math.round(total_ht * 0.2 * 100) / 100;
    const total_ttc = total_ht + tva;

    const { data: invoice, error: invoiceError } = await supabase
      .from(TABLES.invoices)
      .update({
        client_name,
        client_address: client_address ?? null,
        total_ht,
        tva,
        total_ttc,
      })
      .eq("id", invoiceId)
      .eq("user_id", userId)
      .select()
      .single();

    if (invoiceError) {
      return { error: invoiceError.message, invoice: null };
    }

    const { error: deleteError } = await supabase
      .from(TABLES.invoice_items)
      .delete()
      .eq("invoice_id", invoiceId);

    if (deleteError) {
      return { error: deleteError.message, invoice: null };
    }

    const invoiceItems = itemsParsed.map(
      (item: InvoiceItemInput, index: number) => ({
        invoice_id: invoiceId,
        service_name: item.service_name,
        unit_price: item.unit_price,
        quantity: item.quantity,
        total: item.unit_price * item.quantity,
      })
    );

    const { error: itemsError } = await supabase
      .from(TABLES.invoice_items)
      .insert(invoiceItems);

    if (itemsError) {
      return { error: itemsError.message, invoice: null };
    }

    revalidatePath("/invoices");
    revalidatePath(`/invoices/${invoiceId}`);
    return { error: null, invoice };
  } catch (e: unknown) {
    const message =
      e instanceof Error ? e.message : "Une erreur inattendue est survenue";
    return { error: message, invoice: null };
  }
}

export async function deleteInvoiceAction(
  invoiceId: string,
  userId: string
): Promise<{ error: string | null }> {
  try {
    const { error: itemsError } = await supabase
      .from(TABLES.invoice_items)
      .delete()
      .eq("invoice_id", invoiceId);

    if (itemsError) {
      return { error: itemsError.message };
    }

    const { error: invoiceError } = await supabase
      .from(TABLES.invoices)
      .delete()
      .eq("id", invoiceId)
      .eq("user_id", userId);

    if (invoiceError) {
      return { error: invoiceError.message };
    }

    revalidatePath("/invoices");
    return { error: null };
  } catch (e: unknown) {
    const message =
      e instanceof Error ? e.message : "Une erreur inattendue est survenue";
    return { error: message };
  }
}
