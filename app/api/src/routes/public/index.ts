import fp from "fastify-plugin";
import { getActiveWorkshops } from "@services/workshop-service";
import { getActiveTimeslotsByWorkshop } from "@services/timeslot-service";
import { timeslotQuerySchema } from "@schemas/public";
import { validateQuery } from "@utils/validation";
import { sendInternalError } from "@utils/http-error";

export default fp(async (fastify) => {
  fastify.get("/workshops", async (request, reply) => {
    try {
      const data = await getActiveWorkshops(fastify.supabase.service);
      return reply.send({ data });
    } catch (error) {
      request.log.error({ error }, "Failed to fetch workshops");
      return sendInternalError(reply);
    }
  });

  fastify.get("/timeslots", async (request, reply) => {
    const query = validateQuery(reply, timeslotQuerySchema, request.query);
    if (!query) {
      return;
    }

    try {
      const items = await getActiveTimeslotsByWorkshop(
        fastify.supabase.service,
        query.workshop_id,
      );

      fastify.metrics.refreshCapacityGauge(
        items.map((slot) => ({
          workshop_id: slot.workshop_id,
          capacity_left: slot.capacity_left,
        })),
      );

      return reply.send({ data: items });
    } catch (error) {
      request.log.error({ error }, "Failed to fetch timeslots");
      return sendInternalError(reply);
    }
  });
});
