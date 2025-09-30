import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, ChevronDown, ChevronUp, Users } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface Timeslot {
  id: string;
  start_at: string;
  end_at: string;
  capacity_total: number;
  capacity_left: number;
  is_active: boolean;
}

interface Workshop {
  id: string;
  title: string;
  description: string | null;
}

interface WorkshopCardProps {
  workshop: Workshop;
  timeslots: Timeslot[];
  isExpanded: boolean;
  loadingTimeslots: boolean;
  onToggle: () => void;
  onReserve: (timeslotId: string) => void;
  isAuthenticated: boolean;
  onLoginRequired: () => void;
  isMutating?: boolean;
}

export const WorkshopCard = ({
  workshop,
  timeslots,
  isExpanded,
  loadingTimeslots,
  onToggle,
  onReserve,
  isAuthenticated,
  onLoginRequired,
  isMutating = false,
}: WorkshopCardProps) => {
  const getStatusBadge = (timeslot: Timeslot) => {
    if (!timeslot.is_active) {
      return (
        <Badge variant="destructive" className="status-closed">
          Fermé
        </Badge>
      );
    }
    if (timeslot.capacity_left === 0) {
      return (
        <Badge variant="secondary" className="status-full">
          Complet
        </Badge>
      );
    }
    return (
      <Badge variant="default" className="status-available">
        {timeslot.capacity_left} place{timeslot.capacity_left > 1 ? "s" : ""} restante
        {timeslot.capacity_left > 1 ? "s" : ""}
      </Badge>
    );
  };

  const handleReserve = (timeslotId: string) => {
    if (!isAuthenticated) {
      onLoginRequired();
      return;
    }
    onReserve(timeslotId);
  };

  return (
    <Card className="workshop-card overflow-hidden">
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle className="text-xl text-foreground mb-2">{workshop.title}</CardTitle>
            {workshop.description ? (
              <CardDescription className="text-muted-foreground">
                {workshop.description}
              </CardDescription>
            ) : null}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onToggle}
            className="self-start md:self-auto"
          >
            {isExpanded ? (
              <>
                Masquer les créneaux
                <ChevronUp className="ml-2 h-4 w-4" />
              </>
            ) : (
              <>
                Voir les créneaux
                <ChevronDown className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </CardHeader>

      {isExpanded ? (
        <CardContent className="space-y-4">
          {loadingTimeslots ? (
            <div className="flex items-center justify-center py-8 text-muted-foreground">
              Chargement des créneaux…
            </div>
          ) : timeslots.length > 0 ? (
            <div className="space-y-3">
              <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                Créneaux disponibles
              </h4>
              {timeslots.map((timeslot) => (
                <div
                  key={timeslot.id}
                  className="flex flex-col gap-4 rounded-xl border border-border bg-gradient-to-r from-white to-secondary/30 p-4 md:flex-row md:items-center md:justify-between"
                >
                  <div className="flex flex-col gap-2 text-sm md:flex-row md:items-center md:gap-4">
                    <div className="flex items-center gap-2 font-medium">
                      <Calendar className="h-4 w-4 text-primary" />
                      <span>
                        {format(new Date(timeslot.start_at), "EEEE d MMMM", { locale: fr })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-accent" />
                      <span>
                        {format(new Date(timeslot.start_at), "HH:mm")} - {format(new Date(timeslot.end_at), "HH:mm")}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>{timeslot.capacity_total} places</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {getStatusBadge(timeslot)}
                    <Button
                      size="sm"
                      onClick={() => handleReserve(timeslot.id)}
                      disabled={!timeslot.is_active || timeslot.capacity_left === 0 || isMutating}
                      className="bg-primary hover:bg-primary-hover text-primary-foreground disabled:opacity-60"
                    >
                      {!isAuthenticated ? "Se connecter" : isMutating ? "Réservation…" : "Réserver"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-muted-foreground">
              <Calendar className="mx-auto mb-2 h-12 w-12 opacity-50" />
              <p>Aucun créneau disponible pour le moment</p>
            </div>
          )}
        </CardContent>
      ) : null}
    </Card>
  );
};
