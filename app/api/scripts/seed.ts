import { createClient } from "@supabase/supabase-js";
import { env } from "../src/config/env";
import type { Database } from "../src/types/database";

async function main() {
  const supabase = createClient<Database>(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const workshops = [
    {
      title: "Atelier Sécurité Web",
      description: "Découverte des bonnes pratiques OWASP Top 10",
    },
    {
      title: "Formation TypeScript",
      description: "Approfondir les types avancés et patterns",
    },
  ];

  for (const workshop of workshops) {
    const { data, error } = await supabase
      .from("workshops")
      .insert({ ...workshop, is_active: true })
      .select("id")
      .single();

    if (error) {
      throw error;
    }

    const now = new Date();
    const start = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);

    const { error: timeslotError } = await supabase.from("timeslots").insert({
      workshop_id: data.id,
      start_at: start.toISOString(),
      end_at: end.toISOString(),
      capacity_total: 10,
      capacity_left: 10,
      is_active: true,
    });

    if (timeslotError) {
      throw timeslotError;
    }
  }

  console.log("Seed completed");
}

main().catch((error) => {
  console.error("Seed failed", error);
  process.exit(1);
});
