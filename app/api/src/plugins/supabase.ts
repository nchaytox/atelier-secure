import fp from "fastify-plugin";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { env } from "@config/env";
import type { Database } from "@types/database";

export type SupabaseServiceClient = SupabaseClient<Database>;

declare module "fastify" {
  interface FastifyInstance {
    supabase: {
      service: SupabaseServiceClient;
      createUserClient: (accessToken: string) => SupabaseClient<Database>;
    };
  }

  interface FastifyRequest {
    db?: {
      asUser: SupabaseClient<Database>;
      asService: SupabaseServiceClient;
    };
  }
}

export default fp(async (fastify) => {
  const service = createClient<Database>(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const createUserClient = (accessToken: string) =>
    createClient<Database>(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    });

  fastify.decorate("supabase", {
    service,
    createUserClient,
  });
});
