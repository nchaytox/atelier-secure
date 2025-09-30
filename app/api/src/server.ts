import Fastify from "fastify";
import { randomUUID } from "crypto";
import corsPlugin from "@plugins/cors";
import helmetPlugin from "@plugins/helmet";
import rateLimitPlugin from "@plugins/rate-limit";
import metricsPlugin from "@plugins/metrics";
import supabasePlugin from "@plugins/supabase";
import authMiddleware from "@middlewares/auth";
import publicRoutes from "@routes/public";
import bookingRoutes from "@routes/bookings";
import adminRoutes from "@routes/admin";
import { env } from "@config/env";
import { buildLogger } from "@utils/logger";

const fastify = Fastify({
  logger: buildLogger(),
  genReqId: () => randomUUID(),
});

async function bootstrap() {
  await fastify.register(corsPlugin);
  await fastify.register(helmetPlugin);
  await fastify.register(rateLimitPlugin);
  await fastify.register(metricsPlugin);
  await fastify.register(supabasePlugin);
  await fastify.register(authMiddleware);

  await fastify.register(publicRoutes, { prefix: "/" });
  await fastify.register(bookingRoutes, { prefix: "/" });
  await fastify.register(adminRoutes, { prefix: "/" });

  fastify.get("/healthz", async () => ({ status: "ok" }));

  const port = env.PORT;
  const host = "0.0.0.0";

  try {
    await fastify.listen({ port, host });
    fastify.log.info({ port, host }, "API listening");
  } catch (error) {
    fastify.log.error(error, "Failed to start API");
    process.exit(1);
  }
}

bootstrap();

export type AppInstance = typeof fastify;
