import type { Session } from "@supabase/supabase-js";

export const ACCESS_TOKEN_KEY = "supabaseAccessToken";

export function persistSession(session: Session | null) {
  if (session?.access_token) {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, session.access_token);
  } else {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  }
}

export function getStoredAccessToken() {
  return sessionStorage.getItem(ACCESS_TOKEN_KEY);
}
