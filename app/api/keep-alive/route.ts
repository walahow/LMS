import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { handleSchedule } from "@vercel/schedules";
import type { Database } from "@/lib/database.types";
import {
  getSupabaseKey,
  getSupabaseUrl,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

/**
 * Private Vercel Schedule handler that runs a lightweight read query against
 * Supabase every few days so the free-tier project does not pause from inactivity.
 */
export const POST = handleSchedule(async (metadata) => {
  if (!isSupabaseConfigured()) {
    console.warn(
      `[keep-alive] Skipped ${metadata.executionId}: Supabase env vars not configured.`,
    );
    return;
  }

  const url = getSupabaseUrl()!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || getSupabaseKey()!;

  const supabase = createSupabaseClient<Database>(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { error } = await supabase.from("question_sets").select("id").limit(1);

  if (error) {
    throw new Error(`[keep-alive] Supabase ping failed: ${error.message}`);
  }

  console.log(
    `[keep-alive] Supabase ping succeeded (${metadata.executionId} at ${metadata.scheduledAt.toISOString()})`,
  );
});
