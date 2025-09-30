import fp from "fastify-plugin";
import rateLimit from "@fastify/rate-limit";
import { env } from "@config/env";

export default fp(async (fastify) => {
  await fastify.register(rateLimit, {
    global: false,
    name: "rateLimit",
    max: env.RATE_LIMIT_MAX,
    timeWindow: env.RATE_LIMIT_WINDOW_MS,
    addHeadersOnExceeding: {
      "retry-after": true,
      "x-ratelimit-limit": true,
      "x-ratelimit-remaining": true,
      "x-ratelimit-reset": true,
    },
  });

  fastify.addHook("onRoute", (routeOptions) => {
    routeOptions.config = routeOptions.config ?? {};
    if (routeOptions.config.rateLimit === undefined) {
      routeOptions.config.rateLimit = {
        max: env.RATE_LIMIT_MAX,
        timeWindow: env.RATE_LIMIT_WINDOW_MS,
      };
    }
  });
});
