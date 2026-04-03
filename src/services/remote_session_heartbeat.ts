interface HeartbeatOptions {
  timeoutMs: number;
  maxMissed?: number;
}

export class RemoteSessionHeartbeat {
  private lastAckTime: number | null = null;
  private missedBeats = 0;
  private readonly timeoutMs: number;
  private readonly maxMissed: number;

  constructor(options: HeartbeatOptions) {
    this.timeoutMs = options.timeoutMs;
    this.maxMissed = options.maxMissed ?? 3;
  }

  isAlive(): boolean {
    if (this.lastAckTime === null) return false;
    return Date.now() - this.lastAckTime < this.timeoutMs;
  }

  recordAck(): void {
    this.lastAckTime = Date.now();
    this.missedBeats = 0;
  }

  recordMiss(): void {
    this.missedBeats++;
  }

  getLastAckTime(): number | null {
    return this.lastAckTime;
  }

  getMissedBeats(): number {
    return this.missedBeats;
  }

  shouldTerminate(): boolean {
    return this.missedBeats >= this.maxMissed;
  }

  reset(): void {
    this.missedBeats = 0;
    this.lastAckTime = null;
  }
}
