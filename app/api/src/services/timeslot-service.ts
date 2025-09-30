import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@types/database";

export async function getActiveTimeslotsByWorkshop(
  client: SupabaseClient<Database>,
  workshopId: string,
) {
  const { data, error } = await client
    .from("timeslots")
    .select("id, start_at, end_at, capacity_left, capacity_total, is_active, workshop_id")
    .eq("workshop_id", workshopId)
    .eq("is_active", true)
    .order("start_at", { ascending: true });

  if (error) {
    throw error;
  }

  return data ?? [];
}

export interface CreateTimeslotInput {
  workshop_id: string;
  start_at: string;
  end_at: string;
  capacity_total: number;
}

export async function createTimeslot(
  client: SupabaseClient<Database>,
  payload: CreateTimeslotInput,
) {
  const { data, error } = await client
    .from("timeslots")
    .insert({
      ...payload,
      capacity_left: payload.capacity_total,
    })
    .select("id, start_at, end_at, capacity_total, capacity_left, is_active, workshop_id")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function closeTimeslot(
  client: SupabaseClient<Database>,
  timeslotId: string,
) {
  const { data, error } = await client
    .from("timeslots")
    .update({ is_active: false })
    .eq("id", timeslotId)
    .select("id, is_active, workshop_id, capacity_left")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function getTimeslotById(
  client: SupabaseClient<Database>,
  timeslotId: string,
) {
  const { data, error } = await client
    .from("timeslots")
    .select("id, is_active, workshop_id, capacity_left, capacity_total")
    .eq("id", timeslotId)
    .single();

  if (error) {
    throw error;
  }

  return data;
}
