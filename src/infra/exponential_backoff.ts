export interface ExponentialBackoffOptions {
  baseMs: number
  maxMs: number
  jitter?: boolean
  factor?: number
}

export class ExponentialBackoff {
  private attempt = 0
  private readonly baseMs: number
  private readonly maxMs: number
  private readonly jitter: boolean
  private readonly factor: number

  constructor(options: ExponentialBackoffOptions) {
    this.baseMs = options.baseMs
    this.maxMs = options.maxMs
    this.jitter = options.jitter ?? false
    this.factor = options.factor ?? 2
  }

  next(): number {
    const delay = Math.min(this.baseMs * Math.pow(this.factor, this.attempt), this.maxMs)
    this.attempt++

    if (this.jitter) {
      return delay * (0.5 + Math.random() * 0.5)
    }

    return delay
  }

  reset(): void {
    this.attempt = 0
  }
}
