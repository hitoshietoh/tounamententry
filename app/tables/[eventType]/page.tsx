import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSeatedPlayers } from "@/lib/players";
import { TableView } from "@/components/tables/table-view";
import { SupabaseErrorNotice } from "@/components/supabase-error-notice";
import { EVENT_TYPES, type EventType, type Player } from "@/types/player";

export default async function TablesPage({
  params,
}: {
  params: Promise<{ eventType: string }>;
}) {
  const { eventType: rawEventType } = await params;
  const eventType = rawEventType.toUpperCase();

  if (!EVENT_TYPES.includes(eventType as EventType)) notFound();

  let seatedPlayers: Player[];
  try {
    const supabase = await createClient();
    seatedPlayers = await getSeatedPlayers(supabase);
  } catch (error) {
    return (
      <div className="p-4 sm:p-6">
        <SupabaseErrorNotice
          message={error instanceof Error ? error.message : undefined}
        />
      </div>
    );
  }

  return (
    <TableView eventType={eventType as EventType} initialSeatedPlayers={seatedPlayers} />
  );
}
