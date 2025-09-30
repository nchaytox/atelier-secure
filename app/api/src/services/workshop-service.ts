import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@types/database";

export async function getActiveWorkshops(client: SupabaseClient<Database>) {
  const { data, error } = await client
    .from("workshops")
    .select("id, title, description")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}

export interface CreateWorkshopInput {
  title: string;
  description?: string;
  is_active?: boolean;
}

export async function createWorkshop(
  client: SupabaseClient<Database>,
  payload: CreateWorkshopInput,
) {
  const { data, error } = await client
    .from("workshops")
    .insert(payload)
    .select("id, title, description, is_active")
    .single();

  if (error) {
    throw error;
  }

  return data;
}
