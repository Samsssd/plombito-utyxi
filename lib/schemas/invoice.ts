import { z } from "zod";

export const InvoiceItemInputSchema = z.object({
  service_name: z.string().min(1, "Le nom du service est requis"),
  unit_price: z.number().positive("Le prix unitaire doit être positif"),
  quantity: z.number().positive("La quantité doit être positive"),
});

export type InvoiceItemInput = z.infer<typeof InvoiceItemInputSchema>;

export const InvoiceCreateSchema = z.object({
  client_name: z.string().min(1, "Le nom du client est requis"),
  client_address: z.string().optional(),
  items: z.array(InvoiceItemInputSchema).min(1, "Au moins un article est requis"),
});

export type InvoiceCreateInput = z.infer<typeof InvoiceCreateSchema>;
