import { useMemo, useState } from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  useWorkshops,
  useCreateWorkshop,
  useCreateTimeslot,
  useTimeslots,
  useCloseTimeslot,
} from "@/api/hooks";
import {
  createWorkshopSchema,
  createTimeslotSchema,
  CreateWorkshopValues,
  CreateTimeslotValues,
} from "@/validation/admin";
import { Calendar, Clock, Lock } from "lucide-react";

const Admin = () => {
  const { toast } = useToast();
  const { data: workshopsResponse } = useWorkshops();
  const workshops = useMemo(() => workshopsResponse?.data ?? [], [workshopsResponse]);

  const [workshopForm, setWorkshopForm] = useState<CreateWorkshopValues>({
    title: "",
    description: "",
    is_active: true,
  });

  const [timeslotForm, setTimeslotForm] = useState<CreateTimeslotValues>({
    workshop_id: "",
    start_at: "",
    end_at: "",
    capacity_total: 10,
  });

  const {
    data: timeslotsResponse,
    isFetching: timeslotsLoading,
  } = useTimeslots(timeslotForm.workshop_id || null);
  const timeslots = timeslotsResponse?.data ?? [];

  const { mutate: createWorkshop, isPending: creatingWorkshop } = useCreateWorkshop({
    onSuccess: () => {
      toast({ title: "Atelier créé", description: "L'atelier a été ajouté." });
      setWorkshopForm({ title: "", description: "", is_active: true });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Création échouée",
        description: "Impossible de créer l'atelier. Réessayez plus tard.",
      });
    },
  });

  const { mutate: createTimeslot, isPending: creatingTimeslot } = useCreateTimeslot({
    onSuccess: () => {
      toast({ title: "Créneau créé", description: "Le créneau a été ajouté." });
      setTimeslotForm((prev) => ({ ...prev, start_at: "", end_at: "", capacity_total: 10 }));
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Créneau non créé",
        description: error.message ?? "Vérifiez les données saisies.",
      });
    },
  });

  const { mutate: closeTimeslot, isPending: closingTimeslot } = useCloseTimeslot({
    onSuccess: () => {
      toast({ title: "Créneau fermé", description: "Les réservations sont désormais bloquées." });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Fermeture impossible",
        description: "Impossible de fermer ce créneau maintenant.",
      });
    },
  });

  const handleCreateWorkshop = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = createWorkshopSchema.safeParse(workshopForm);
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Champs invalides";
      toast({ variant: "destructive", title: "Validation", description: message });
      return;
    }
    createWorkshop(parsed.data);
  };

  const handleCreateTimeslot = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = createTimeslotSchema.safeParse(timeslotForm);
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Champs invalides";
      toast({ variant: "destructive", title: "Validation", description: message });
      return;
    }
    if (new Date(parsed.data.start_at) >= new Date(parsed.data.end_at)) {
      toast({
        variant: "destructive",
        title: "Validation",
        description: "L'heure de début doit précéder l'heure de fin.",
      });
      return;
    }
    createTimeslot(parsed.data);
  };

  const handleCloseTimeslot = (id: string) => {
    const confirmed = window.confirm("Confirmer la fermeture de ce créneau ?");
    if (!confirmed) {
      return;
    }
    closeTimeslot({ id });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5">
      <Header />
      <div className="container mx-auto px-4 py-16 space-y-12">
        <section className="rounded-xl border border-border bg-white/90 p-8 shadow-sm">
          <h2 className="mb-6 text-2xl font-semibold">Créer un atelier</h2>
          <form onSubmit={handleCreateWorkshop} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Titre</Label>
              <Input
                id="title"
                value={workshopForm.title}
                onChange={(event) => setWorkshopForm((prev) => ({ ...prev, title: event.target.value }))}
                placeholder="Atelier AWS sécurisé"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={workshopForm.description ?? ""}
                onChange={(event) => setWorkshopForm((prev) => ({ ...prev, description: event.target.value }))}
                placeholder="Ajoutez une description détaillée"
                rows={3}
              />
            </div>
            <div className="flex items-center justify-end">
              <Button type="submit" disabled={creatingWorkshop}>
                {creatingWorkshop ? "Création…" : "Créer"}
              </Button>
            </div>
          </form>
        </section>

        <section className="rounded-xl border border-border bg-white/90 p-8 shadow-sm">
          <h2 className="mb-6 text-2xl font-semibold">Gérer les créneaux</h2>
          <form onSubmit={handleCreateTimeslot} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="workshop">Atelier</Label>
              <select
                id="workshop"
                className="w-full rounded-md border border-input bg-background p-2"
                value={timeslotForm.workshop_id}
                onChange={(event) =>
                  setTimeslotForm((prev) => ({ ...prev, workshop_id: event.target.value }))
                }
                required
              >
                <option value="">Sélectionner un atelier</option>
                {workshops.map((workshop) => (
                  <option key={workshop.id} value={workshop.id}>
                    {workshop.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="start_at">Début</Label>
                <Input
                  id="start_at"
                  type="datetime-local"
                  value={timeslotForm.start_at}
                  onChange={(event) =>
                    setTimeslotForm((prev) => ({ ...prev, start_at: event.target.value }))
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_at">Fin</Label>
                <Input
                  id="end_at"
                  type="datetime-local"
                  value={timeslotForm.end_at}
                  onChange={(event) =>
                    setTimeslotForm((prev) => ({ ...prev, end_at: event.target.value }))
                  }
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="capacity">Capacité totale</Label>
              <Input
                id="capacity"
                type="number"
                min={1}
                value={timeslotForm.capacity_total}
                onChange={(event) =>
                  setTimeslotForm((prev) => ({ ...prev, capacity_total: Number(event.target.value) }))
                }
                required
              />
            </div>
            <div className="flex items-center justify-end">
              <Button type="submit" disabled={creatingTimeslot || !timeslotForm.workshop_id}>
                {creatingTimeslot ? "Création…" : "Créer le créneau"}
              </Button>
            </div>
          </form>

          <div className="mt-8 space-y-4">
            <h3 className="text-lg font-semibold">Créneaux existants</h3>
            {timeslotForm.workshop_id ? (
              timeslotsLoading ? (
                <div className="rounded-lg border border-border bg-white p-6 text-center text-muted-foreground">
                  Chargement des créneaux…
                </div>
              ) : timeslots.length === 0 ? (
                <div className="rounded-lg border border-border bg-white p-6 text-center text-muted-foreground">
                  Aucun créneau trouvé pour cet atelier.
                </div>
              ) : (
                <div className="space-y-3">
                  {timeslots.map((slot) => (
                    <div
                      key={slot.id}
                      className="flex flex-col gap-4 rounded-lg border border-border bg-white p-4 md:flex-row md:items-center md:justify-between"
                    >
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-primary" />
                          <span>
                            {format(new Date(slot.start_at), "EEEE d MMMM", { locale: fr })}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-accent" />
                          <span>
                            {format(new Date(slot.start_at), "HH:mm")} - {format(new Date(slot.end_at), "HH:mm")}
                          </span>
                        </div>
                        <div className="text-muted-foreground">
                          {slot.capacity_left}/{slot.capacity_total} places disponibles
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCloseTimeslot(slot.id)}
                        disabled={closingTimeslot || !slot.is_active}
                        className="flex items-center gap-2"
                      >
                        <Lock className="h-4 w-4" />
                        Fermer
                      </Button>
                    </div>
                  ))}
                </div>
              )
            ) : (
              <p className="text-sm text-muted-foreground">
                Sélectionnez un atelier pour consulter ses créneaux.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Admin;
