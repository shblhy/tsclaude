export interface ContextWindowUsageSamplerOptions {
  capacity: number;
  nearCapacityThreshold?: number;
}

export interface UsageSample {
  tokens: number;
  timestamp: number;
}

export class ContextWindowUsageSampler {
  readonly capacity: number;
  private readonly _threshold: number;
  private _samples: UsageSample[] = [];

  constructor(opts: ContextWindowUsageSamplerOptions) {
    this.capacity = opts.capacity;
    this._threshold = opts.nearCapacityThreshold ?? 0.8;
  }

  record(tokens: number): void {
    this._samples.push({ tokens, timestamp: Date.now() });
  }

  get count(): number {
    return this._samples.length;
  }

  get samples(): UsageSample[] {
    return this._samples;
  }

  get usageRatio(): number {
    if (this._samples.length === 0) return 0;
    return this._samples[this._samples.length - 1].tokens / this.capacity;
  }

  get usagePercent(): number {
    return Math.round(this.usageRatio * 100);
  }

  get remainingTokens(): number {
    if (this._samples.length === 0) return this.capacity;
    return this.capacity - this._samples[this._samples.length - 1].tokens;
  }

  get isNearCapacity(): boolean {
    return this.usageRatio > this._threshold;
  }

  get peak(): number {
    if (this._samples.length === 0) return 0;
    return Math.max(...this._samples.map((s) => s.tokens));
  }

  get average(): number {
    if (this._samples.length === 0) return 0;
    return this._samples.reduce((sum, s) => sum + s.tokens, 0) / this._samples.length;
  }

  clear(): void {
    this._samples = [];
  }
}
