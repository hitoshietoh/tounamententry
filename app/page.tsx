import { createClient } from "@/lib/supabase/server";
import { getEventStats } from "@/lib/players";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { SupabaseErrorNotice } from "@/components/supabase-error-notice";
import type { DashboardStats } from "@/types/player";

export default async function DashboardPage() {
  let stats: DashboardStats;
  try {
    const supabase = await createClient();
    stats = await getEventStats(supabase);
  } catch (error) {
    return (
      <div className="p-4 sm:p-6">
        <SupabaseErrorNotice
          message={error instanceof Error ? error.message : undefined}
        />
      </div>
    );
  }

  return <DashboardView initialStats={stats} />;
}
