import fp from "fastify-plugin";
import type { FastifyReply, FastifyRequest } from "fastify";
import { sendForbidden, sendUnauthorized, sendInternalError } from "@utils/http-error";
import { getUserProfile } from "@services/profile-service";
import { serializeError } from "@utils/supabase-errors";

declare module "fastify" {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void> | void;
    requireAdmin: (request: FastifyRequest, reply: FastifyReply) => Promise<void> | void;
  }

  interface FastifyRequest {
    accessToken?: string;
    user?: {
      id: string;
      role: string;
      email?: string;
    };
  }
}

const authPlugin = fp(async (fastify) => {
  fastify.decorate("authenticate", async (request, reply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return sendUnauthorized(reply);
    }

    const token = authHeader.slice("Bearer ".length).trim();
    if (!token) {
      return sendUnauthorized(reply);
    }

    const { data, error } = await fastify.supabase.service.auth.getUser(token);
    if (error || !data?.user) {
      const serialized = serializeError(error ?? { message: "Invalid token" });
      request.log.warn({ error: serialized }, "Token validation failed");
      return sendUnauthorized(reply);
    }

    try {
      const profile = await getUserProfile(fastify.supabase.service, data.user.id);
      if (!profile) {
        return sendForbidden(reply);
      }

      request.accessToken = token;
      request.user = {
        id: data.user.id,
        role: profile.role,
        email: data.user.email ?? undefined,
      };

      request.db = {
        asService: fastify.supabase.service,
        asUser: fastify.supabase.createUserClient(token),
      };

      request.log = request.log.child({ user_id: data.user.id });
    } catch (err) {
      request.log.error({ err }, "Failed to fetch user profile");
      return sendInternalError(reply);
    }
  });

  fastify.decorate("requireAdmin", async (request, reply) => {
    if (!request.user) {
      return sendUnauthorized(reply);
    }
    if (request.user.role !== "admin") {
      return sendForbidden(reply);
    }
  });
});

export default authPlugin;
