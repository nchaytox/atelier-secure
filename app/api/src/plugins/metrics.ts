import fp from "fastify-plugin";
import { Counter, Gauge, Histogram, register as globalRegister } from "prom-client";

const httpRequestsTotal = new Counter({
  name: "http_requests_total",
  help: "Total count of HTTP requests",
  labelNames: ["method", "route", "status"],
});

const http5xxTotal = new Counter({
  name: "http_5xx_total",
  help: "Total count of HTTP 5xx responses",
  labelNames: ["method", "route"],
});

const httpRequestDurationSeconds = new Histogram({
  name: "http_request_duration_seconds",
  help: "HTTP request duration in seconds",
  labelNames: ["method", "route", "status"],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2, 5],
});

const bookingDurationSeconds = new Histogram({
  name: "booking_duration_seconds",
  help: "Duration of booking operations",
  labelNames: ["action"],
  buckets: [0.01, 0.05, 0.1, 0.2, 0.5, 1, 2],
});

const capacityLeftGauge = new Gauge({
  name: "timeslot_capacity_left",
  help: "Current capacity left per workshop",
  labelNames: ["workshop_id"],
});

declare module "fastify" {
  interface FastifyInstance {
    metrics: {
      httpRequestsTotal: typeof httpRequestsTotal;
      http5xxTotal: typeof http5xxTotal;
      httpRequestDurationSeconds: typeof httpRequestDurationSeconds;
      bookingDurationSeconds: typeof bookingDurationSeconds;
      capacityLeftGauge: typeof capacityLeftGauge;
      refreshCapacityGauge: (entries: Array<{ workshop_id: string; capacity_left: number }>) => void;
      getMetrics: () => Promise<string>;
    };
  }

  interface FastifyReply {
    locals: {
      metricsStart?: bigint;
    };
  }
}

globalRegister.registerMetric(httpRequestsTotal);
globalRegister.registerMetric(http5xxTotal);
globalRegister.registerMetric(httpRequestDurationSeconds);
globalRegister.registerMetric(bookingDurationSeconds);
globalRegister.registerMetric(capacityLeftGauge);

export default fp(async (fastify) => {
  fastify.decorate("metrics", {
    httpRequestsTotal,
    http5xxTotal,
    httpRequestDurationSeconds,
    bookingDurationSeconds,
    capacityLeftGauge,
    refreshCapacityGauge(entries: Array<{ workshop_id: string; capacity_left: number }>) {
      capacityLeftGauge.reset();
      const aggregates = new Map<string, { total: number; count: number }>();

      for (const entry of entries) {
        const aggregate = aggregates.get(entry.workshop_id) ?? { total: 0, count: 0 };
        aggregate.total += entry.capacity_left;
        aggregate.count += 1;
        aggregates.set(entry.workshop_id, aggregate);
      }

      for (const [workshopId, aggregate] of aggregates) {
        capacityLeftGauge.set(
          { workshop_id: workshopId },
          aggregate.count === 0 ? 0 : aggregate.total / aggregate.count,
        );
      }
    },
    async getMetrics() {
      return globalRegister.metrics();
    },
  });

  fastify.addHook("onRequest", (request, reply, done) => {
    reply.locals = reply.locals ?? {};
    reply.locals.metricsStart = process.hrtime.bigint();
    done();
  });

  fastify.addHook("onResponse", (request, reply, done) => {
    const route = request.routerPath ?? request.url;
    const status = reply.statusCode.toString();
    const labels = { method: request.method, route, status };

    fastify.metrics.httpRequestsTotal.inc(labels);
    if (reply.statusCode >= 500) {
      fastify.metrics.http5xxTotal.inc({ method: request.method, route });
    }

    if (reply.locals.metricsStart) {
      const diff = Number(process.hrtime.bigint() - reply.locals.metricsStart) / 1e9;
      fastify.metrics.httpRequestDurationSeconds.observe(labels, diff);
    }

    done();
  });

  fastify.get("/metrics", async () => fastify.metrics.getMetrics());
});
