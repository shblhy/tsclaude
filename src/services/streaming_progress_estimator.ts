interface EstimatorOptions {
  expectedTokens: number;
}

export class StreamingProgressEstimator {
  private readonly expectedTokens: number;
  private _receivedTokens = 0;
  private _forcedComplete = false;

  constructor(options: EstimatorOptions) {
    this.expectedTokens = options.expectedTokens;
  }

  recordTokens(count: number): void {
    this._receivedTokens += count;
  }

  markComplete(): void {
    this._forcedComplete = true;
    this._receivedTokens = this.expectedTokens;
  }

  get receivedTokens(): number {
    return this._receivedTokens;
  }

  get progressRatio(): number {
    if (this._forcedComplete) return 1;
    return Math.min(1, this._receivedTokens / this.expectedTokens);
  }

  get progressPercent(): number {
    return Math.floor(this.progressRatio * 100);
  }

  get isComplete(): boolean {
    return this._forcedComplete || this._receivedTokens >= this.expectedTokens;
  }

  get remainingTokens(): number {
    return Math.max(0, this.expectedTokens - this._receivedTokens);
  }

  reset(): void {
    this._receivedTokens = 0;
    this._forcedComplete = false;
  }
}
