import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@types/database";

interface Profile {
  id: string;
  role: string;
}

export async function getUserProfile(
  client: SupabaseClient<Database>,
  userId: string,
): Promise<Profile | null> {
  const { data, error } = await client
    .from("profiles")
    .select("id, role")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ?? null;
}
