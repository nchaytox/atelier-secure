import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { WorkshopCard } from "@/components/workshop/WorkshopCard";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/auth/AuthProvider";
import {
  useCreateBooking,
  useTimeslots,
  useWorkshops,
} from "@/api/hooks";
import { Calendar, Sparkles, Shield, Clock } from "lucide-react";
import { ApiError } from "@/api/client";

const Catalog = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();
  const { data: workshopsResponse, isLoading, isError } = useWorkshops();
  const [expandedWorkshopId, setExpandedWorkshopId] = useState<string | null>(null);
  const {
    data: timeslotsResponse,
    isFetching: timeslotsLoading,
  } = useTimeslots(expandedWorkshopId);

  const workshops = useMemo(() => workshopsResponse?.data ?? [], [workshopsResponse]);
  const timeslots = timeslotsResponse?.data ?? [];

  const handleApiError = (error: ApiError) => {
    if (error.statusCode === 401 || error.statusCode === 403) {
      toast({
        variant: "destructive",
        title: "Connexion requise",
        description: "Connectez-vous pour réserver un atelier.",
      });
      navigate("/login");
      return;
    }

    const message =
      error.code === "conflict"
        ? error.message ?? "Ce créneau n'est plus disponible."
        : "Une erreur est survenue. Veuillez réessayer.";

    toast({
      variant: "destructive",
      title: "Réservation impossible",
      description: message,
    });
  };

  const { mutate: createBooking, isPending: bookingMutation } = useCreateBooking({
    onSuccess: () => {
      toast({
        title: "Réservation confirmée",
        description: "Votre place a été réservée avec succès.",
      });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });

  const handleReserve = (timeslotId: string) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    createBooking({ timeslot_id: timeslotId });
  };

  const handleToggleWorkshop = (workshopId: string) => {
    setExpandedWorkshopId((current) => (current === workshopId ? null : workshopId));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5">
        <Header />
        <div className="flex h-96 items-center justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-primary" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5">
        <Header />
        <div className="flex h-96 flex-col items-center justify-center space-y-4">
          <p className="text-lg font-semibold">Impossible de charger les ateliers.</p>
          <Button onClick={() => window.location.reload()}>Réessayer</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5">
      <Header />

      <section className="px-4 py-20">
        <div className="container mx-auto text-center">
          <div className="mx-auto max-w-4xl">
            <h1 className="mb-6 text-5xl font-bold md:text-6xl">
              Réservez vos {""}
              <span className="bg-gradient-primary bg-clip-text text-transparent">ateliers</span>{" "}
              en toute simplicité
            </h1>
            <p className="mb-8 text-xl leading-relaxed text-muted-foreground">
              Découvrez notre catalogue d'ateliers et formations. Réservation instantanée, annulation
              flexible, expérience sécurisée.
            </p>

            <div className="mb-12 flex flex-wrap justify-center gap-6">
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

            {!isAuthenticated && (
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
                <Button
                  size="lg"
                  className="btn-hero"
                  onClick={() => navigate("/login?mode=signup")}
                >
                  Créer mon compte
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => navigate("/login")}
                  className="bg-white/80 hover:bg-white"
                >
                  Se connecter
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="px-4 py-16">
        <div className="container mx-auto">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold">Nos ateliers disponibles</h2>
            <p className="mx-auto max-w-2xl text-muted-foreground">
              Explorez notre sélection d'ateliers et formations conçus pour développer vos compétences.
            </p>
          </div>

          {workshops.length > 0 ? (
            <div className="grid gap-8 md:gap-12">
              {workshops.map((workshop) => (
                <WorkshopCard
                  key={workshop.id}
                  workshop={workshop}
                  timeslots={expandedWorkshopId === workshop.id ? timeslots : []}
                  isExpanded={expandedWorkshopId === workshop.id}
                  loadingTimeslots={expandedWorkshopId === workshop.id && timeslotsLoading}
                  onToggle={() => handleToggleWorkshop(workshop.id)}
                  onReserve={handleReserve}
                  isAuthenticated={isAuthenticated}
                  onLoginRequired={() => navigate("/login")}
                  isMutating={bookingMutation}
                />
              ))}
            </div>
          ) : (
            <div className="py-12 text-center">
              <Calendar className="mx-auto mb-4 h-16 w-16 text-muted-foreground opacity-50" />
              <h3 className="mb-2 text-xl font-semibold">Aucun atelier disponible</h3>
              <p className="text-muted-foreground">Revenez bientôt pour découvrir nos nouveaux ateliers !</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Catalog;
