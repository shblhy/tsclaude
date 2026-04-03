interface FeatureEntry {
  enabled: boolean;
  value?: unknown;
  variant?: string;
}

export class GrowthbookFeatureFlagEvaluator {
  private features = new Map<string, FeatureEntry>();

  register(name: string, enabled: boolean, value?: unknown): void {
    const existing = this.features.get(name) ?? {};
    this.features.set(name, { ...existing, enabled, value });
  }

  registerVariant(name: string, variant: string): void {
    const existing = this.features.get(name) ?? { enabled: true };
    this.features.set(name, { ...existing, variant });
  }

  isEnabled(name: string): boolean {
    return this.features.get(name)?.enabled ?? false;
  }

  getVariant(name: string): string | null {
    return this.features.get(name)?.variant ?? null;
  }

  evaluate<T>(name: string, defaultValue: T): T {
    const entry = this.features.get(name);
    if (!entry || !entry.enabled) return defaultValue;
    return (entry.value as T) ?? defaultValue;
  }

  bulkLoad(flags: Record<string, boolean>): void {
    for (const [name, enabled] of Object.entries(flags)) {
      this.register(name, enabled);
    }
  }

  getEnabledFeatures(): string[] {
    return Array.from(this.features.entries())
      .filter(([, e]) => e.enabled)
      .map(([name]) => name);
  }

  reset(): void {
    this.features.clear();
  }
}
