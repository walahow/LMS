import { describe, expect, it, vi } from "vitest";
import { formatKeepAliveError, pingSupabaseWithRetry } from "./keep-alive";

describe("keep-alive retry helper", () => {
  it("extracts title and hibernation-pool hint from Cloudflare HTML error pages", () => {
    const html = `<!DOCTYPE html><html><head><title>supabase.co | 526: Invalid SSL certificate</title></head><body>2406-da1a.hibernation-pool-ap-south-1.supabase.com</body></html>`;
    expect(formatKeepAliveError(html)).toBe(
      "supabase.co | 526: Invalid SSL certificate (hibernation-pool wake-up)",
    );
  });

  it("succeeds on first attempt without sleeping", async () => {
    const ping = vi.fn().mockResolvedValueOnce({ error: null });
    const sleep = vi.fn().mockResolvedValue(undefined);

    const result = await pingSupabaseWithRetry(ping, {
      retryDelaysMs: [100, 200],
      sleep,
    });

    expect(result).toEqual({ attempts: 1 });
    expect(ping).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
  });

  it("retries after Cloudflare 526 wake-up error and succeeds on a later attempt", async () => {
    const html526 =
      "<!DOCTYPE html><html><head><title>supabase.co | 526: Invalid SSL certificate</title></head><body>hibernation-pool-ap-south-1.supabase.com</body></html>";
    const ping = vi
      .fn()
      .mockResolvedValueOnce({ error: { message: html526 } })
      .mockRejectedValueOnce(new Error("fetch failed"))
      .mockResolvedValueOnce({ error: null });
    const sleep = vi.fn().mockResolvedValue(undefined);
    const onRetry = vi.fn();

    const result = await pingSupabaseWithRetry(ping, {
      retryDelaysMs: [3_000, 6_000, 10_000],
      sleep,
      onRetry,
    });

    expect(result).toEqual({ attempts: 3 });
    expect(ping).toHaveBeenCalledTimes(3);
    expect(sleep).toHaveBeenNthCalledWith(1, 3_000);
    expect(sleep).toHaveBeenNthCalledWith(2, 6_000);
    expect(onRetry).toHaveBeenCalledTimes(2);
    expect(onRetry).toHaveBeenNthCalledWith(
      1,
      1,
      4,
      "supabase.co | 526: Invalid SSL certificate (hibernation-pool wake-up)",
      3_000,
    );
  });

  it("throws a concise error after exhausting all retries", async () => {
    const ping = vi.fn().mockResolvedValue({
      error: {
        message:
          "<!DOCTYPE html><html><head><title>supabase.co | 526: Invalid SSL certificate</title></head><body>hibernation-pool</body></html>",
      },
    });
    const sleep = vi.fn().mockResolvedValue(undefined);

    await expect(
      pingSupabaseWithRetry(ping, {
        retryDelaysMs: [10, 20],
        sleep,
      }),
    ).rejects.toThrow(
      "[keep-alive] Supabase ping failed after 3 attempts: supabase.co | 526: Invalid SSL certificate (hibernation-pool wake-up)",
    );
    expect(ping).toHaveBeenCalledTimes(3);
    expect(sleep).toHaveBeenCalledTimes(2);
  });
});
