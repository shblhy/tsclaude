/**
 * TelemetryEventEnricher
 *
 * 对应 Claude Code 的 telemetry_event_batcher.ts / telemetry.ts
 * 在遥测事件发送前自动附加标准化字段
 */

export interface EnricherConfig {
  sessionId: string;
  model: string;
  platform: string;
  version: string;
}

export interface TelemetryEvent {
  name: string;
  data: Record<string, unknown>;
}

export interface EnrichedEvent extends TelemetryEvent {
  sessionId: string;
  model: string;
  platform: string;
  version: string;
  timestamp: string;
}

export class TelemetryEventEnricher {
  private config: EnricherConfig;

  constructor(config: EnricherConfig) {
    this.config = { ...config };
  }

  updateConfig(partial: Partial<EnricherConfig>): void {
    this.config = { ...this.config, ...partial };
  }

  enrich(event: TelemetryEvent, extra?: Record<string, unknown>): EnrichedEvent {
    return {
      name: event.name,
      data: { ...event.data, ...extra },
      sessionId: this.config.sessionId,
      model: this.config.model,
      platform: this.config.platform,
      version: this.config.version,
      timestamp: new Date().toISOString(),
    };
  }

  enrichAll(events: TelemetryEvent[]): EnrichedEvent[] {
    return events.map((e) => this.enrich(e));
  }
}
