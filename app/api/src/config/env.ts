import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  FRONTEND_ORIGIN: z.string().url(),
  PORT: z.coerce.number().default(3000),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(60_000),
  RATE_LIMIT_MAX: z.coerce.number().default(100),
  RATE_LIMIT_BOOKINGS_MAX: z.coerce.number().default(20),
  RATE_LIMIT_BOOKINGS_WINDOW_MS: z.coerce.number().default(60_000)
});

export type Env = z.infer<typeof envSchema>;

export const env: Env = envSchema.parse(process.env);
