export class ModelResponseLatencyTracker {
  private _samples: number[] = [];
  private _byModel = new Map<string, number[]>();

  get count(): number {
    return this._samples.length;
  }

  get mean(): number {
    if (this._samples.length === 0) return 0;
    return this._samples.reduce((a, b) => a + b, 0) / this._samples.length;
  }

  get min(): number {
    if (this._samples.length === 0) return 0;
    return Math.min(...this._samples);
  }

  get max(): number {
    if (this._samples.length === 0) return 0;
    return Math.max(...this._samples);
  }

  get p50(): number {
    return this._percentile(50);
  }

  get p95(): number {
    return this._percentile(95);
  }

  record(latencyMs: number): void {
    this._samples.push(latencyMs);
  }

  recordFor(model: string, latencyMs: number): void {
    this.record(latencyMs);
    if (!this._byModel.has(model)) this._byModel.set(model, []);
    this._byModel.get(model)!.push(latencyMs);
  }

  meanFor(model: string): number {
    const samples = this._byModel.get(model) ?? [];
    if (samples.length === 0) return 0;
    return samples.reduce((a, b) => a + b, 0) / samples.length;
  }

  modelNames(): string[] {
    return Array.from(this._byModel.keys());
  }

  reset(): void {
    this._samples = [];
    this._byModel.clear();
  }

  private _percentile(pct: number): number {
    if (this._samples.length === 0) return 0;
    const sorted = [...this._samples].sort((a, b) => a - b);
    const index = Math.ceil((pct / 100) * sorted.length) - 1;
    return sorted[Math.max(0, index)];
  }
}
