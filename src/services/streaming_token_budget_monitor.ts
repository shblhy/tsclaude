type ThresholdCallback = (pct: number) => void;

interface ThresholdEntry {
  pct: number;
  cb: ThresholdCallback;
  fired: boolean;
}

export class StreamingTokenBudgetMonitor {
  private _budget: number;
  private _consumed = 0;
  private _thresholds: ThresholdEntry[] = [];

  constructor(budget: number) {
    this._budget = budget;
  }

  get budget(): number {
    return this._budget;
  }

  get consumed(): number {
    return this._consumed;
  }

  get remaining(): number {
    return Math.max(0, this._budget - this._consumed);
  }

  get isExhausted(): boolean {
    return this._consumed >= this._budget;
  }

  get usagePercent(): number {
    if (this._budget === 0) return 100;
    return Math.min(100, Math.floor((this._consumed / this._budget) * 100));
  }

  record(tokens: number): void {
    this._consumed += tokens;
    this._checkThresholds();
  }

  reset(): void {
    this._consumed = 0;
    for (const t of this._thresholds) t.fired = false;
  }

  setBudget(budget: number): void {
    this._budget = budget;
    for (const t of this._thresholds) t.fired = false;
    this._checkThresholds();
  }

  onThreshold(pct: number, cb: ThresholdCallback): void {
    this._thresholds.push({ pct, cb, fired: false });
  }

  private _checkThresholds(): void {
    const current = this.usagePercent;
    for (const t of this._thresholds) {
      if (!t.fired && current >= t.pct) {
        t.fired = true;
        t.cb(t.pct);
      }
    }
  }
}
