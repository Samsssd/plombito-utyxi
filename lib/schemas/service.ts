import { z } from "zod";

/**
 * Zod schema for creating a new service (prestation).
 * All fields are required for creation.
 */
export const ServiceCreateSchema = z.object({
  name: z.string().min(1, "Le nom est requis"),
  default_price: z.coerce.number().positive("Le prix doit être supérieur à zéro"),
  unit: z.string().min(1, "L'unité est requise"),
});

export type ServiceCreateInput = z.infer<typeof ServiceCreateSchema>;

/**
 * Zod schema representing a full service row (including auto-generated fields).
 */
export const ServiceSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  default_price: z.number().positive(),
  unit: z.string().min(1),
  created_at: z.string().datetime(),
});

export type Service = z.infer<typeof ServiceSchema>;
