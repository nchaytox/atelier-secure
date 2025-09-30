interface SupabaseError {
  code?: string;
  message: string;
  details?: string;
}

export function isUniqueViolation(error: SupabaseError) {
  return error.code === "23505";
}

export function isCapacityError(error: SupabaseError) {
  return /No capacity available/i.test(error.message ?? "");
}

export function isRecordNotFound(error: SupabaseError) {
  return error.code === "PGRST116" || /No rows? found/i.test(error.message ?? "");
}

export function serializeError(error: unknown): SupabaseError {
  if (typeof error === "object" && error && "message" in error) {
    const casted = error as SupabaseError;
    return {
      code: casted.code,
      message: casted.message,
      details: casted.details,
    };
  }
  return { message: "Unknown error" };
}
