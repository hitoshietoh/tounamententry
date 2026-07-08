import { createClient } from "@/lib/supabase/server";
import { listPlayers } from "@/lib/players";
import { PlayersView } from "@/components/players/players-view";
import { SupabaseErrorNotice } from "@/components/supabase-error-notice";
import type { Player } from "@/types/player";

export default async function PlayersPage() {
  let players: Player[];
  try {
    const supabase = await createClient();
    players = await listPlayers(supabase);
  } catch (error) {
    return (
      <div className="p-4 sm:p-6">
        <SupabaseErrorNotice
          message={error instanceof Error ? error.message : undefined}
        />
      </div>
    );
  }

  return <PlayersView initialPlayers={players} />;
}
