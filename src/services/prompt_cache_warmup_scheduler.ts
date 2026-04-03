interface WarmupEntry {
  intervalMs: number;
  warmedUp: boolean;
}

export class PromptCacheWarmupScheduler {
  private entries = new Map<string, WarmupEntry>();

  schedule(key: string, intervalMs: number): void {
    const existing = this.entries.get(key);
    if (existing) {
      existing.intervalMs = intervalMs;
    } else {
      this.entries.set(key, { intervalMs, warmedUp: false });
    }
  }

  cancel(key: string): void {
    this.entries.delete(key);
  }

  isScheduled(key: string): boolean {
    return this.entries.has(key);
  }

  markWarmedUp(key: string): void {
    const entry = this.entries.get(key);
    if (entry) entry.warmedUp = true;
  }

  isWarmedUp(key: string): boolean {
    return this.entries.get(key)?.warmedUp === true;
  }

  get scheduledCount(): number {
    return this.entries.size;
  }

  get warmedUpCount(): number {
    let count = 0;
    for (const e of this.entries.values()) if (e.warmedUp) count++;
    return count;
  }

  get pendingKeys(): string[] {
    const result: string[] = [];
    for (const [key, e] of this.entries) if (!e.warmedUp) result.push(key);
    return result;
  }

  getIntervalMs(key: string): number | undefined {
    return this.entries.get(key)?.intervalMs;
  }

  clear(): void {
    this.entries.clear();
  }
}
