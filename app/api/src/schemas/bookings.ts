import { z } from "zod";
import { uuid } from "@schemas/common";

export const createBookingBodySchema = z.object({
  timeslot_id: uuid,
});

export const cancelBookingParamsSchema = z.object({
  id: uuid,
});

export type CreateBookingBody = z.infer<typeof createBookingBodySchema>;
export type CancelBookingParams = z.infer<typeof cancelBookingParamsSchema>;
