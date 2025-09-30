import { z } from "zod";
import { isoDateSchema, uuidSchema } from "@/validation/common";

export const createWorkshopSchema = z.object({
  title: z.string().min(1, "Titre requis").max(100, "Titre trop long"),
  description: z.string().max(1000, "Description trop longue").optional(),
  is_active: z.boolean().optional(),
});

export const createTimeslotSchema = z.object({
  workshop_id: uuidSchema,
  start_at: isoDateSchema,
  end_at: isoDateSchema,
  capacity_total: z.coerce.number().int().positive("Capacité invalide"),
});

export const closeTimeslotSchema = z.object({
  timeslot_id: uuidSchema,
});

export type CreateWorkshopValues = z.infer<typeof createWorkshopSchema>;
export type CreateTimeslotValues = z.infer<typeof createTimeslotSchema>;
export type CloseTimeslotValues = z.infer<typeof closeTimeslotSchema>;
