import { z } from "zod";
import { uuid } from "@schemas/common";

export const timeslotQuerySchema = z.object({
  workshop_id: uuid,
});

export type TimeslotQuery = z.infer<typeof timeslotQuerySchema>;
