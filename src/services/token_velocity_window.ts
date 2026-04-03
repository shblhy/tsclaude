interface VelocitySample {
  tokens: number;
  timestamp: number;
}

export class TokenVelocityWindow {
  private samples: VelocitySample[] = [];

  constructor(private windowMs: number) {}

  addSample(tokens: number, timestamp: number): void {
    this.samples.push({ tokens, timestamp });
  }

  evictExpired(): void {
    const cutoff = Date.now() - this.windowMs;
    this.samples = this.samples.filter(s => s.timestamp >= cutoff);
  }

  getSampleCount(): number {
    return this.samples.length;
  }

  getTotalTokens(): number {
    return this.samples.reduce((sum, s) => sum + s.tokens, 0);
  }

  getVelocity(): number {
    if (this.samples.length === 0) return 0;
    const total = this.getTotalTokens();
    // velocity = total tokens / window size in seconds
    return total / (this.windowMs / 1000);
  }

  getAveragePerSample(): number {
    if (this.samples.length === 0) return 0;
    return this.getTotalTokens() / this.samples.length;
  }

  getPeakTokens(): number {
    if (this.samples.length === 0) return 0;
    return Math.max(...this.samples.map(s => s.tokens));
  }

  reset(): void {
    this.samples = [];
  }

  formatVelocity(velocity: number): string {
    if (velocity === 0) return "0 tok/s";
    return `${Math.round(velocity)} tok/s`;
  }
}
