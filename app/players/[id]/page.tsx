import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getPlayerWithHistory } from "@/lib/players";
import { PlayerDetailView } from "@/components/player-detail/player-detail-view";
import { SupabaseErrorNotice } from "@/components/supabase-error-notice";

export default async function PlayerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let player;
  try {
    const supabase = await createClient();
    player = await getPlayerWithHistory(supabase, id);
  } catch (error) {
    return (
      <div className="p-4 sm:p-6">
        <SupabaseErrorNotice
          message={error instanceof Error ? error.message : undefined}
        />
      </div>
    );
  }

  if (!player) notFound();

  return <PlayerDetailView id={id} initialData={player} />;
}
