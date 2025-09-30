import fp from "fastify-plugin";
import { validateBody, validateParams } from "@utils/validation";
import {
  createWorkshopBodySchema,
  createTimeslotBodySchema,
  closeTimeslotParamsSchema,
} from "@schemas/admin";
import { sendConflict, sendInternalError, sendNotFound, sendValidationError } from "@utils/http-error";
import { createWorkshop } from "@services/workshop-service";
import {
  createTimeslot,
  closeTimeslot,
  getTimeslotById,
  getActiveTimeslotsByWorkshop,
} from "@services/timeslot-service";
import { serializeError } from "@utils/supabase-errors";

export default fp(async (fastify) => {
  fastify.post(
    "/admin/workshops",
    {
      preHandler: [fastify.authenticate.bind(fastify), fastify.requireAdmin.bind(fastify)],
    },
    async (request, reply) => {
      const payload = validateBody(reply, createWorkshopBodySchema, request.body);
      if (!payload) {
        return;
      }

      try {
        const workshop = await createWorkshop(fastify.supabase.service, payload);
        return reply.status(201).send({ data: workshop });
      } catch (error) {
        const serialized = serializeError(error);
        request.log.error({ error: serialized }, "Failed to create workshop");
        return sendInternalError(reply);
      }
    },
  );

  fastify.post(
    "/admin/timeslots",
    {
      preHandler: [fastify.authenticate.bind(fastify), fastify.requireAdmin.bind(fastify)],
    },
    async (request, reply) => {
      const payload = validateBody(reply, createTimeslotBodySchema, request.body);
      if (!payload) {
        return;
      }

      const { start_at, end_at } = payload;
      if (new Date(start_at) >= new Date(end_at)) {
        return sendValidationError(reply, {
          fieldErrors: {
            start_at: ["start_at must be before end_at"],
            end_at: ["end_at must be after start_at"],
          },
        });
      }

      try {
        const timeslot = await createTimeslot(fastify.supabase.service, payload);
        const allSlots = await getActiveTimeslotsByWorkshop(
          fastify.supabase.service,
          timeslot.workshop_id,
        );
        fastify.metrics.refreshCapacityGauge(
          allSlots.map((slot) => ({
            workshop_id: slot.workshop_id,
            capacity_left: slot.capacity_left,
          })),
        );
        return reply.status(201).send({ data: timeslot });
      } catch (error) {
        const serialized = serializeError(error);
        request.log.error({ error: serialized }, "Failed to create timeslot");
        return sendInternalError(reply);
      }
    },
  );

  fastify.post(
    "/admin/timeslots/:id/close",
    {
      preHandler: [fastify.authenticate.bind(fastify), fastify.requireAdmin.bind(fastify)],
    },
    async (request, reply) => {
      const params = validateParams(reply, closeTimeslotParamsSchema, request.params);
      if (!params) {
        return;
      }

      try {
        const existing = await getTimeslotById(fastify.supabase.service, params.id);
        if (!existing) {
          return sendNotFound(reply, "Timeslot not found");
        }

        const updated = await closeTimeslot(fastify.supabase.service, params.id);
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
        return reply.send({ data: updated });
      } catch (error) {
        const serialized = serializeError(error);
        request.log.error({ error: serialized }, "Failed to close timeslot");
        return sendInternalError(reply);
      }
    },
  );
});
