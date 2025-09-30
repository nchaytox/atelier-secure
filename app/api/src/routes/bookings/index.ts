import fp from "fastify-plugin";
import { env } from "@config/env";
import { validateBody, validateParams } from "@utils/validation";
import {
  createBookingBodySchema,
  cancelBookingParamsSchema,
} from "@schemas/bookings";
import { sendConflict, sendInternalError, sendNotFound } from "@utils/http-error";
import { createBooking, listMyBookings, cancelBooking } from "@services/booking-service";
import { getTimeslotById, getActiveTimeslotsByWorkshop } from "@services/timeslot-service";
import { isCapacityError, isRecordNotFound, isUniqueViolation, serializeError } from "@utils/supabase-errors";

export default fp(async (fastify) => {
  fastify.post(
    "/bookings",
    {
      preHandler: fastify.authenticate.bind(fastify),
      config: {
        rateLimit: {
          max: env.RATE_LIMIT_BOOKINGS_MAX,
          timeWindow: env.RATE_LIMIT_BOOKINGS_WINDOW_MS,
        },
      },
    },
    async (request, reply) => {
      const parsed = validateBody(reply, createBookingBodySchema, request.body);
      if (!parsed || !request.user || !request.db) {
        return;
      }

      const timer = fastify.metrics.bookingDurationSeconds.startTimer({ action: "create" });

      try {
        const timeslot = await getTimeslotById(fastify.supabase.service, parsed.timeslot_id);
        if (!timeslot?.is_active) {
          timer();
          return sendConflict(reply, "Timeslot is not available");
        }

        const booking = await createBooking(request.db.asUser, {
          timeslot_id: parsed.timeslot_id,
          user_id: request.user.id,
        });

        timer();

        const updatedTimeslot = await getTimeslotById(
          fastify.supabase.service,
          parsed.timeslot_id,
        );
        if (updatedTimeslot) {
          const allSlots = await getActiveTimeslotsByWorkshop(
            fastify.supabase.service,
            updatedTimeslot.workshop_id,
          );
          fastify.metrics.refreshCapacityGauge(
            allSlots.map((slot) => ({
              workshop_id: slot.workshop_id,
              capacity_left: slot.capacity_left,
            })),
          );
        }

        return reply.status(201).send({ data: booking });
      } catch (error) {
        timer();
        const serialized = serializeError(error);
        if (isUniqueViolation(serialized)) {
          return sendConflict(reply, "You already booked this timeslot");
        }
        if (isCapacityError(serialized)) {
          return sendConflict(reply, "No capacity available for this timeslot");
        }

        request.log.error({ error: serialized }, "Failed to create booking");
        return sendInternalError(reply);
      }
    },
  );

  fastify.get(
    "/bookings/me",
    { preHandler: fastify.authenticate.bind(fastify) },
    async (request, reply) => {
      if (!request.db) {
        return;
      }

      try {
        const items = await listMyBookings(request.db.asUser);
        return reply.send({ data: items });
      } catch (error) {
        const serialized = serializeError(error);
        request.log.error({ error: serialized }, "Failed to list bookings");
        return sendInternalError(reply);
      }
    },
  );

  fastify.post(
    "/bookings/:id/cancel",
    {
      preHandler: fastify.authenticate.bind(fastify),
      config: {
        rateLimit: {
          max: env.RATE_LIMIT_BOOKINGS_MAX,
          timeWindow: env.RATE_LIMIT_BOOKINGS_WINDOW_MS,
        },
      },
    },
    async (request, reply) => {
      const params = validateParams(reply, cancelBookingParamsSchema, request.params);
      if (!params || !request.db) {
        return;
      }

      const timer = fastify.metrics.bookingDurationSeconds.startTimer({ action: "cancel" });

      try {
        const cancelled = await cancelBooking(request.db.asUser, params.id);
        timer();

        const updated = await getTimeslotById(fastify.supabase.service, cancelled.timeslot_id);
        if (updated) {
          const allSlots = await getActiveTimeslotsByWorkshop(
            fastify.supabase.service,
            updated.workshop_id,
          );
          fastify.metrics.refreshCapacityGauge(
            allSlots.map((slot) => ({
              workshop_id: slot.workshop_id,
              capacity_left: slot.capacity_left,
            })),
          );
        }

        return reply.send({ data: cancelled });
      } catch (error) {
        timer();
        const serialized = serializeError(error);
        if (isRecordNotFound(serialized)) {
          return sendNotFound(reply, "Booking not found");
        }
        request.log.error({ error: serialized }, "Failed to cancel booking");
        return sendInternalError(reply);
      }
    },
  );
});
