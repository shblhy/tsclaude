export interface ActivitySummary {
  totalActivities: number;
  uniqueTypes: number;
  breakdown: Map<string, number>;
  startedAt: number | null;
  lastActivityAt: number | null;
}

export class SessionActivityTracker {
  private counts = new Map<string, number>();
  private lastType: string | null = null;
  private startedAt: number | null = null;
  private lastAt: number | null = null;

  recordActivity(type: string): void {
    this.counts.set(type, (this.counts.get(type) ?? 0) + 1);
    this.lastType = type;
    const now = Date.now();
    if (this.startedAt === null) this.startedAt = now;
    this.lastAt = now;
  }

  getCount(type: string): number {
    return this.counts.get(type) ?? 0;
  }

  getLastActivity(): string | null {
    return this.lastType;
  }

  getElapsedMs(): number | null {
    if (this.startedAt === null) return null;
    return Date.now() - this.startedAt;
  }

  getIdleMs(): number | null {
    if (this.lastAt === null) return null;
    return Date.now() - this.lastAt;
  }

  getSummary(): ActivitySummary {
    let total = 0;
    for (const v of this.counts.values()) total += v;
    return {
      totalActivities: total,
      uniqueTypes: this.counts.size,
      breakdown: new Map(this.counts),
      startedAt: this.startedAt,
      lastActivityAt: this.lastAt,
    };
  }

  reset(): void {
    this.counts.clear();
    this.lastType = null;
    this.startedAt = null;
    this.lastAt = null;
  }

  isActive(thresholdMs: number): boolean {
    if (this.lastAt === null) return false;
    return Date.now() - this.lastAt <= thresholdMs;
  }
}
