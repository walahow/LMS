import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { handleSchedule } from "@vercel/schedules";
import type { Database } from "@/lib/database.types";
import { pingSupabaseWithRetry } from "@/lib/keep-alive";
import {
  getSupabaseKey,
  getSupabaseUrl,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export const maxDuration = 60;

/**
 * Private Vercel Schedule handler that runs a lightweight read query against
 * Supabase on a recurring cadence so the free-tier project does not pause from
 * inactivity. Retries transient Cloudflare 526 / 5xx cold wake-up errors from
 * Supabase's hibernation pool within the same invocation.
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

  const { attempts } = await pingSupabaseWithRetry(
    async () =>
      supabase
        .from("question_sets")
        .select("id")
        .limit(1)
        .abortSignal(AbortSignal.timeout(10_000)),
    {
      onRetry: (attempt, total, errMsg, delayMs) => {
        console.warn(
          `[keep-alive] Attempt ${attempt}/${total} failed (${metadata.executionId}): ${errMsg}. Retrying in ${delayMs}ms...`,
        );
      },
    },
  );

  console.log(
    `[keep-alive] Supabase ping succeeded on attempt ${attempts} (${metadata.executionId} at ${metadata.scheduledAt.toISOString()})`,
  );
});
