export enum CompactionStrategy {
  NONE = "NONE",
  MICRO = "MICRO",
  SESSION_MEMORY = "SESSION_MEMORY",
  AUTO_COMPACT = "AUTO_COMPACT",
}

export interface CompactionContext {
  usagePct: number;
  messageCount: number;
}

interface Thresholds {
  microAt: number;       // default 50%
  sessionAt: number;     // default 70%
  autoAt: number;        // default 85%
  highMessageCount: number; // default 100 messages
}

const DEFAULTS: Thresholds = {
  microAt: 50,
  sessionAt: 70,
  autoAt: 85,
  highMessageCount: 100,
};

export class CompactionStrategySelector {
  private readonly _t: Thresholds;

  constructor(thresholds?: Partial<Thresholds>) {
    this._t = { ...DEFAULTS, ...thresholds };
  }

  select(ctx: CompactionContext): CompactionStrategy {
    const { usagePct, messageCount } = ctx;

    if (usagePct >= this._t.autoAt) return CompactionStrategy.AUTO_COMPACT;
    if (usagePct >= this._t.sessionAt) return CompactionStrategy.SESSION_MEMORY;

    // Many messages is a signal for at-least-micro even if token usage is OK
    if (usagePct >= this._t.microAt || messageCount >= this._t.highMessageCount) {
      return CompactionStrategy.MICRO;
    }

    return CompactionStrategy.NONE;
  }

  describe(ctx: CompactionContext): string {
    const strategy = this.select(ctx);
    switch (strategy) {
      case CompactionStrategy.NONE:
        return `No compaction needed — context usage is ${ctx.usagePct}%.`;
      case CompactionStrategy.MICRO:
        return `Micro compaction recommended — context at ${ctx.usagePct}%, ${ctx.messageCount} messages.`;
      case CompactionStrategy.SESSION_MEMORY:
        return `Session memory compaction recommended — context at ${ctx.usagePct}%.`;
      case CompactionStrategy.AUTO_COMPACT:
        return `Auto-compact required — context at ${ctx.usagePct}%, approaching the limit.`;
    }
  }

  isUrgent(ctx: CompactionContext): boolean {
    return this.select(ctx) === CompactionStrategy.AUTO_COMPACT;
  }
}
