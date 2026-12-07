export type RateLimitResult = { ok: true } | { ok: false; retryAfterSeconds: number };

export class MemoryRateLimiter {
  private hits = new Map<string, number[]>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly now: () => number = Date.now,
  ) {}

  consume(key: string): RateLimitResult {
    const current = this.now();
    const recent = (this.hits.get(key) ?? []).filter((hit) => current - hit < this.windowMs);
    if (recent.length >= this.limit) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((recent[0] + this.windowMs - current) / 1000),
      );
      this.hits.set(key, recent);
      return { ok: false, retryAfterSeconds };
    }
    recent.push(current);
    this.hits.set(key, recent);
    return { ok: true };
  }
}
