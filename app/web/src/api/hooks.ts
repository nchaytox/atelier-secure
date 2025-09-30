import { useMutation, type UseMutationOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiClient, ApiError } from "./client";
import { getStoredAccessToken } from "@/auth/session";

type Workshop = { id: string; title: string; description: string | null };
type WorkshopsResponse = { data: Workshop[] };
type Timeslot = { id: string; start_at: string; end_at: string; capacity_left: number; capacity_total: number; is_active: boolean; workshop_id: string };
type TimeslotsResponse = { data: Timeslot[] };
type Booking = {
  id: string;
  status: string;
  timeslot_id: string;
  timeslots?: {
    start_at: string;
    end_at: string;
    workshop_id: string;
  } | null;
};
type BookingsResponse = { data: Booking[] };
type BookingMutationResponse = { data: Booking };
type AdminWorkshopResponse = { data: Workshop & { is_active: boolean | null } };
type AdminTimeslotResponse = { data: Timeslot & { workshop_id: string } };

type CreateBookingParams = { timeslot_id: string };
type CancelBookingParams = { id: string };

type CreateWorkshopInput = {
  title: string;
  description?: string;
  is_active?: boolean;
};

type CreateTimeslotInput = {
  workshop_id: string;
  start_at: string;
  end_at: string;
  capacity_total: number;
};

type CloseTimeslotInput = { id: string };

const client = new ApiClient({
  getToken: async () => getStoredAccessToken(),
});

export function useWorkshops() {
  return useQuery<WorkshopsResponse, ApiError>({
    queryKey: ["workshops"],
    queryFn: () => client.request<WorkshopsResponse>("/workshops"),
  });
}

export function useTimeslots(workshopId: string | null) {
  return useQuery<TimeslotsResponse, ApiError>({
    queryKey: ["timeslots", workshopId],
    enabled: Boolean(workshopId),
    queryFn: () => client.request<TimeslotsResponse>(`/timeslots?workshop_id=${workshopId}`),
  });
}

export function useMyBookings(enabled = true) {
  return useQuery<BookingsResponse, ApiError>({
    queryKey: ["bookings", "me"],
    enabled,
    queryFn: () => client.request<BookingsResponse>("/bookings/me"),
  });
}

export function useCreateBooking(
  options?: UseMutationOptions<BookingMutationResponse, ApiError, CreateBookingParams>,
) {
  const queryClient = useQueryClient();

  return useMutation<BookingMutationResponse, ApiError, CreateBookingParams>({
    mutationFn: (payload) =>
      client.request<BookingMutationResponse>("/bookings", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["bookings", "me"] });
      queryClient.invalidateQueries({ queryKey: ["timeslots"] });
      queryClient.invalidateQueries({ queryKey: ["workshops"] });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}

export function useCancelBooking(
  options?: UseMutationOptions<BookingMutationResponse, ApiError, CancelBookingParams>,
) {
  const queryClient = useQueryClient();

  return useMutation<BookingMutationResponse, ApiError, CancelBookingParams>({
    mutationFn: ({ id }) =>
      client.request<BookingMutationResponse>(`/bookings/${id}/cancel`, {
        method: "POST",
      }),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["bookings", "me"] });
      queryClient.invalidateQueries({ queryKey: ["workshops"] });
      queryClient.invalidateQueries({ queryKey: ["timeslots"] });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}

export function useCreateWorkshop(
  options?: UseMutationOptions<AdminWorkshopResponse, ApiError, CreateWorkshopInput>,
) {
  const queryClient = useQueryClient();

  return useMutation<AdminWorkshopResponse, ApiError, CreateWorkshopInput>({
    mutationFn: (payload) =>
      client.request<AdminWorkshopResponse>("/admin/workshops", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["workshops"] });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}

export function useCreateTimeslot(
  options?: UseMutationOptions<AdminTimeslotResponse, ApiError, CreateTimeslotInput>,
) {
  const queryClient = useQueryClient();

  return useMutation<AdminTimeslotResponse, ApiError, CreateTimeslotInput>({
    mutationFn: (payload) =>
      client.request<AdminTimeslotResponse>("/admin/timeslots", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["workshops"] });
      queryClient.invalidateQueries({ queryKey: ["timeslots", variables.workshop_id] });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}

export function useCloseTimeslot(
  options?: UseMutationOptions<AdminTimeslotResponse, ApiError, CloseTimeslotInput>,
) {
  const queryClient = useQueryClient();

  return useMutation<AdminTimeslotResponse, ApiError, CloseTimeslotInput>({
    mutationFn: ({ id }) =>
      client.request<AdminTimeslotResponse>(`/admin/timeslots/${id}/close`, {
        method: "POST",
      }),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["workshops"] });
      queryClient.invalidateQueries({ queryKey: ["timeslots", data.data.workshop_id] });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}
