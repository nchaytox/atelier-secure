import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@types/database";

export interface CreateBookingInput {
  timeslot_id: string;
  user_id: string;
}

export async function createBooking(
  client: SupabaseClient<Database>,
  payload: CreateBookingInput,
) {
  const { data, error } = await client
    .from("bookings")
    .insert({
      timeslot_id: payload.timeslot_id,
      user_id: payload.user_id,
      status: "booked",
    })
    .select("id, status, timeslot_id, created_at")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function listMyBookings(client: SupabaseClient<Database>) {
  const { data, error } = await client
    .from("bookings")
    .select("id, status, timeslot_id, timeslots(start_at, end_at, workshop_id)")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function cancelBooking(
  client: SupabaseClient<Database>,
  bookingId: string,
) {
  const { data, error } = await client
    .from("bookings")
    .update({ status: "cancelled" })
    .eq("id", bookingId)
    .select("id, status, timeslot_id")
    .single();

  if (error) {
    throw error;
  }

  return data;
}
