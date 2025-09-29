import { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { WorkshopCard } from "@/components/workshop/WorkshopCard";
import { supabase } from "@/integrations/supabase/client";
import { User, Session } from "@supabase/supabase-js";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { Calendar, Sparkles, Shield, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Workshop {
  id: string;
  title: string;
  description: string;
  timeslots: Array<{
    id: string;
    start_at: string;
    end_at: string;
    capacity_total: number;
    capacity_left: number;
    is_active: boolean;
  }>;
}

interface Profile {
  role: string;
}

const Index = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [userProfile, setUserProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          setTimeout(() => {
            fetchUserProfile(session.user.id);
          }, 0);
        } else {
          setUserProfile(null);
        }
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        fetchUserProfile(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single();

      if (error) throw error;
      setUserProfile(data);
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  const fetchWorkshops = async () => {
    try {
      const { data, error } = await supabase
        .from('workshops')
        .select(`
          id,
          title,
          description,
          timeslots (
            id,
            start_at,
            end_at,
            capacity_total,
            capacity_left,
            is_active
          )
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setWorkshops(data || []);
    } catch (error) {
      console.error('Error fetching workshops:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de charger les ateliers.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkshops();
  }, []);

  const handleReserve = async (timeslotId: string) => {
    if (!user) {
      navigate('/auth');
      return;
    }

    try {
      const { error } = await supabase
        .from('bookings')
        .insert({
          user_id: user.id,
          timeslot_id: timeslotId,
          status: 'booked'
        });

      if (error) {
        if (error.code === '23505') { // Unique constraint violation
          toast({
            variant: "destructive",
            title: "Déjà réservé",
            description: "Vous avez déjà réservé ce créneau.",
          });
        } else if (error.message.includes('No capacity available')) {
          toast({
            variant: "destructive",
            title: "Complet",
            description: "Ce créneau n'a plus de places disponibles.",
          });
        } else {
          throw error;
        }
        return;
      }

      toast({
        title: "Réservation confirmée !",
        description: "Votre place a été réservée avec succès.",
      });

      // Refresh workshops to update capacity
      fetchWorkshops();
      
    } catch (error) {
      console.error('Error creating booking:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de créer la réservation.",
      });
    }
  };

  const handleLoginRequired = () => {
    navigate('/auth');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5">
        <Header user={user} userRole={userProfile?.role} />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5">
      <Header user={user} userRole={userProfile?.role} />
      
      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Réservez vos{" "}
              <span className="bg-gradient-primary bg-clip-text text-transparent">
                ateliers
              </span>{" "}
              en toute simplicité
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Découvrez notre catalogue d'ateliers et formations. Réservation instantanée, 
              annulation flexible, expérience sécurisée.
            </p>
            
            <div className="flex flex-wrap justify-center gap-6 mb-12">
              <div className="flex items-center space-x-2 text-sm">
                <Shield className="h-5 w-5 text-success" />
                <span>Paiement sécurisé</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <Clock className="h-5 w-5 text-primary" />
                <span>Réservation instantanée</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <Sparkles className="h-5 w-5 text-accent" />
                <span>Ateliers de qualité</span>
              </div>
            </div>

            {!user && (
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  size="lg" 
                  className="btn-hero"
                  onClick={() => navigate('/auth?mode=signup')}
                >
                  Créer mon compte
                </Button>
                <Button 
                  variant="outline" 
                  size="lg"
                  onClick={() => navigate('/auth')}
                  className="bg-white/80 hover:bg-white"
                >
                  Se connecter
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Workshops Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Nos ateliers disponibles</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Explorez notre sélection d'ateliers et formations conçus pour développer vos compétences
            </p>
          </div>

          {workshops.length > 0 ? (
            <div className="grid gap-8 md:gap-12">
              {workshops.map((workshop) => (
                <WorkshopCard
                  key={workshop.id}
                  workshop={workshop}
                  onReserve={handleReserve}
                  isAuthenticated={!!user}
                  onLoginRequired={handleLoginRequired}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Calendar className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-xl font-semibold mb-2">Aucun atelier disponible</h3>
              <p className="text-muted-foreground">
                Revenez bientôt pour découvrir nos nouveaux ateliers !
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Index;
