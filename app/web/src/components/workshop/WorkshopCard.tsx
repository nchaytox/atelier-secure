import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Users, MapPin } from "lucide-react";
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
  description: string;
  timeslots: Timeslot[];
}

interface WorkshopCardProps {
  workshop: Workshop;
  onReserve?: (timeslotId: string) => void;
  isAuthenticated: boolean;
  onLoginRequired: () => void;
}

export const WorkshopCard = ({ 
  workshop, 
  onReserve, 
  isAuthenticated, 
  onLoginRequired 
}: WorkshopCardProps) => {
  const getStatusBadge = (timeslot: Timeslot) => {
    if (!timeslot.is_active) {
      return <Badge variant="destructive" className="status-closed">Fermé</Badge>;
    }
    if (timeslot.capacity_left === 0) {
      return <Badge variant="secondary" className="status-full">Complet</Badge>;
    }
    return <Badge variant="default" className="status-available">
      {timeslot.capacity_left} place{timeslot.capacity_left > 1 ? 's' : ''} restante{timeslot.capacity_left > 1 ? 's' : ''}
    </Badge>;
  };

  const handleReserve = (timeslotId: string) => {
    if (!isAuthenticated) {
      onLoginRequired();
      return;
    }
    onReserve?.(timeslotId);
  };

  return (
    <Card className="workshop-card overflow-hidden">
      <CardHeader className="pb-4">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-xl text-foreground mb-2">
              {workshop.title}
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              {workshop.description}
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {workshop.timeslots?.length > 0 ? (
          <div className="space-y-3">
            <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
              Créneaux disponibles
            </h4>
            {workshop.timeslots.map((timeslot) => (
              <div
                key={timeslot.id}
                className="flex items-center justify-between p-4 border border-border rounded-xl bg-gradient-to-r from-white to-secondary/30"
              >
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2 text-sm">
                    <Calendar className="h-4 w-4 text-primary" />
                    <span className="font-medium">
                      {format(new Date(timeslot.start_at), "EEEE d MMMM", { locale: fr })}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <Clock className="h-4 w-4 text-accent" />
                    <span>
                      {format(new Date(timeslot.start_at), "HH:mm")} - {format(new Date(timeslot.end_at), "HH:mm")}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span>{timeslot.capacity_total} places</span>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  {getStatusBadge(timeslot)}
                  <Button
                    size="sm"
                    onClick={() => handleReserve(timeslot.id)}
                    disabled={!timeslot.is_active || timeslot.capacity_left === 0}
                    className="bg-primary hover:bg-primary-hover text-primary-foreground"
                  >
                    {!isAuthenticated ? "Se connecter" : "Réserver"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>Aucun créneau disponible pour le moment</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};