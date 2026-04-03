export type TelemetryEvent = {
  name: string
  timestamp: number
  data: Record<string, unknown>
}

export type TelemetryCollector = {
  collect: (event: TelemetryEvent) => Promise<void>
}

export type TelemetryOptions = {
  filter?: (event: TelemetryEvent) => boolean
}

export class TelemetrySystem {
  private collectors: TelemetryCollector[] = []
  private filter?: (event: TelemetryEvent) => boolean

  constructor(options?: TelemetryOptions) {
    this.filter = options?.filter
  }

  addCollector(collector: TelemetryCollector): void {
    this.collectors.push(collector)
  }

  async track(name: string, data: Record<string, unknown>): Promise<void> {
    const event: TelemetryEvent = {
      name,
      timestamp: Date.now(),
      data,
    }

    if (this.filter && !this.filter(event)) {
      return
    }

    await Promise.allSettled(
      this.collectors.map((collector) => collector.collect(event))
    )
  }

  clear(): void {
    this.collectors = []
  }
}
