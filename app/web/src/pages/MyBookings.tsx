import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { useMyBookings, useCancelBooking } from "@/api/hooks";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/auth/AuthProvider";
import { Calendar, Clock, Trash2 } from "lucide-react";

const MyBookings = () => {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const { data, isLoading, isError } = useMyBookings(isAuthenticated);
  const { mutate: cancelBooking, isPending } = useCancelBooking({
    onSuccess: () => {
      toast({
        title: "Réservation annulée",
        description: "La place a été libérée.",
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Annulation impossible",
        description: "Une erreur est survenue. Réessayez plus tard.",
      });
    },
  });

  const bookings = data?.data ?? [];

  const handleCancel = (id: string) => {
    const confirmed = window.confirm("Voulez-vous annuler cette réservation ?");
    if (!confirmed) {
      return;
    }
    cancelBooking({ id });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5">
      <Header />
      <div className="container mx-auto px-4 py-16">
        <h1 className="mb-8 text-3xl font-bold">Mes réservations</h1>

        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-primary" />
          </div>
        ) : isError ? (
          <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-6 text-destructive">
            Impossible de récupérer vos réservations pour le moment.
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-lg border border-border bg-white p-8 text-center text-muted-foreground">
            Vous n'avez pas encore de réservation.
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const timeslot = booking.timeslots;
              return (
                <div
                  key={booking.id}
                  className="flex flex-col gap-4 rounded-xl border border-border bg-white/90 p-6 shadow-sm md:flex-row md:items-center md:justify-between"
                >
                  <div className="space-y-2">
                    <div className="text-sm font-medium uppercase text-muted-foreground">
                      {booking.status === "booked" ? "Réservé" : "Annulé"}
                    </div>
                    {timeslot ? (
                      <div className="flex flex-col gap-2 text-sm md:flex-row md:items-center md:gap-6">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-primary" />
                          <span>
                            {format(new Date(timeslot.start_at), "EEEE d MMMM yyyy", { locale: fr })}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-accent" />
                          <span>
                            {format(new Date(timeslot.start_at), "HH:mm")} -
                            {" "}
                            {format(new Date(timeslot.end_at), "HH:mm")}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">Créneau indisponible.</p>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCancel(booking.id)}
                      disabled={booking.status !== "booked" || isPending}
                      className="flex items-center gap-2 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                      Annuler
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
