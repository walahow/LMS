export interface PingResult {
  error: { message: string } | null;
}

export interface RetryOptions {
  /** Delays in ms before each retry. Total attempts = retryDelaysMs.length + 1. */
  retryDelaysMs?: number[];
  sleep?: (ms: number) => Promise<void>;
  onRetry?: (attempt: number, totalAttempts: number, errorMessage: string, delayMs: number) => void;
}

export const DEFAULT_KEEP_ALIVE_RETRY_DELAYS_MS = [3_000, 6_000, 10_000, 15_000];

/**
 * Extracts a concise summary when Supabase/Cloudflare returns an HTML error page
 * (e.g., Cloudflare 526 during hibernation-pool cold wake-up).
 */
export function formatKeepAliveError(rawMessage: string): string {
  const trimmed = rawMessage.trim();
  if (/<!doctype\s+html|<html[\s>]/i.test(trimmed)) {
    const titleMatch = trimmed.match(/<title>([^<]+)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : "HTML error response";
    const hibernation = /hibernation-pool/i.test(trimmed) ? " (hibernation-pool wake-up)" : "";
    return `${title}${hibernation}`;
  }
  return trimmed.length > 300 ? `${trimmed.slice(0, 300)}...` : trimmed;
}

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Runs a Supabase keep-alive ping with retries and backoff so cold wake-ups
 * from Supabase's free-tier hibernation pool (which can return Cloudflare 526/5xx
 * on the initial request) recover cleanly within the same scheduled invocation.
 */
export async function pingSupabaseWithRetry(
  pingFn: () => Promise<PingResult>,
  options: RetryOptions = {},
): Promise<{ attempts: number }> {
  const retryDelaysMs = options.retryDelaysMs ?? DEFAULT_KEEP_ALIVE_RETRY_DELAYS_MS;
  const sleep = options.sleep ?? defaultSleep;
  const totalAttempts = retryDelaysMs.length + 1;
  let lastError = "Unknown error";

  for (let attempt = 1; attempt <= totalAttempts; attempt++) {
    try {
      const { error } = await pingFn();
      if (!error) {
        return { attempts: attempt };
      }
      lastError = formatKeepAliveError(error.message || "Unknown Supabase error");
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      lastError = formatKeepAliveError(message);
    }

    if (attempt < totalAttempts) {
      const delayMs = retryDelaysMs[attempt - 1];
      options.onRetry?.(attempt, totalAttempts, lastError, delayMs);
      await sleep(delayMs);
    }
  }

  throw new Error(
    `[keep-alive] Supabase ping failed after ${totalAttempts} attempts: ${lastError}`,
  );
}
