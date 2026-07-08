import { AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function SupabaseErrorNotice({ message }: { message?: string }) {
  return (
    <Alert variant="destructive" className="rounded-2xl">
      <AlertTriangle className="size-4" />
      <AlertTitle>Supabaseに接続できません</AlertTitle>
      <AlertDescription>
        {message ??
          ".env.local に NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY を設定し、supabase/migrations を適用してください。"}
      </AlertDescription>
    </Alert>
  );
}
