import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/auth/supabase/client";
import { persistSession, getStoredAccessToken } from "@/auth/session";
import { useToast } from "@/hooks/use-toast";

interface Profile {
  id: string;
  role: string;
}

interface AuthContextValue {
  user: User | null;
  profile: Profile | null;
  session: Session | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  getAccessToken: () => string | null;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const handleSession = async (incoming: Session | null) => {
      if (!mounted) {
        return;
      }
      setSession(incoming);
      setUser(incoming?.user ?? null);
      setAccessToken(incoming?.access_token ?? null);
      persistSession(incoming);
      if (incoming?.user) {
        await fetchProfile(incoming.user.id);
      } else {
        setProfile(null);
      }
      setLoading(false);
    };

    supabase.auth
      .getSession()
      .then(({ data: { session } }) => handleSession(session))
      .catch((error) => {
        console.error("Error restoring session", error);
        setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      await handleSession(newSession);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, role")
        .eq("id", userId)
        .maybeSingle();

      if (error) {
        throw error;
      }

      setProfile(data ?? null);
    } catch (error) {
      console.error("Failed to fetch profile", error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de récupérer votre profil.",
      });
      setProfile(null);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    persistSession(null);
    setUser(null);
    setSession(null);
    setProfile(null);
    setAccessToken(null);
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      session,
      loading,
      isAuthenticated: Boolean(user && accessToken),
      isAdmin: profile?.role === "admin",
      getAccessToken: () => accessToken ?? getStoredAccessToken(),
      signOut,
      refreshProfile: () => (user ? fetchProfile(user.id) : Promise.resolve()),
    }),
    [user, profile, session, loading, accessToken],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
};
