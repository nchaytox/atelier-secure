import { z } from "zod";
import { isoDate, uuid } from "@schemas/common";

export const createWorkshopBodySchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().max(1000).optional(),
  is_active: z.boolean().optional(),
});

export const createTimeslotBodySchema = z.object({
  workshop_id: uuid,
  start_at: isoDate,
  end_at: isoDate,
  capacity_total: z.number().int().positive(),
});

export const closeTimeslotParamsSchema = z.object({
  id: uuid,
});

export type CreateWorkshopBody = z.infer<typeof createWorkshopBodySchema>;
export type CreateTimeslotBody = z.infer<typeof createTimeslotBodySchema>;
export type CloseTimeslotParams = z.infer<typeof closeTimeslotParamsSchema>;
