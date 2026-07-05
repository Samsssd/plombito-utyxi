"use client";

import { supabase } from "@/lib/supabase/client";
import { TABLES, ServicesRow } from "@/lib/supabase/tables";
import { ServiceCreateInput, ServiceCreateSchema } from "@/lib/schemas/service";

export async function fetchServicesAction(): Promise<ServicesRow[]> {
  const { data, error } = await supabase
    .from(TABLES.services)
    .select("*")
    .order("name");

  if (error) {
    throw new Error(`Erreur lors de la récupération des prestations: ${error.message}`);
  }

  return data as ServicesRow[];
}

export async function fetchServiceAction(id: string): Promise<ServicesRow | null> {
  const { data, error } = await supabase
    .from(TABLES.services)
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    throw new Error(`Erreur lors de la récupération de la prestation: ${error.message}`);
  }

  return data as ServicesRow | null;
}

export async function createServiceAction(input: ServiceCreateInput): Promise<{ service: ServicesRow | null; error: string | null }> {
  const result = ServiceCreateSchema.safeParse(input);
  if (!result.success) {
    return { service: null, error: result.error.issues.map((i: { message: string }) => i.message).join(", ") };
  }

  const { data, error } = await supabase
    .from(TABLES.services)
    .insert({
      name: result.data.name,
      default_price: result.data.default_price,
      unit: result.data.unit,
    })
    .select()
    .single();

  if (error) {
    return { service: null, error: `Erreur lors de la création de la prestation: ${error.message}` };
  }

  return { service: data as ServicesRow, error: null };
}

export async function updateServiceAction(id: string, input: Partial<ServiceCreateInput>): Promise<{ service: ServicesRow | null; error: string | null }> {
  const updateData: Record<string, unknown> = {};
  if (input.name !== undefined) updateData.name = input.name;
  if (input.default_price !== undefined) updateData.default_price = input.default_price;
  if (input.unit !== undefined) updateData.unit = input.unit;

  const { data, error } = await supabase
    .from(TABLES.services)
    .update(updateData)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { service: null, error: `Erreur lors de la mise à jour de la prestation: ${error.message}` };
  }

  return { service: data as ServicesRow, error: null };
}

export async function deleteServiceAction(id: string): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from(TABLES.services)
    .delete()
    .eq("id", id);

  if (error) {
    return { error: `Erreur lors de la suppression de la prestation: ${error.message}` };
  }

  return { error: null };
}
