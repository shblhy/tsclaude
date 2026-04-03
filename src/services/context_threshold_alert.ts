/**
 * ContextThresholdAlert - 上下文用量阈值告警
 *
 * 监控上下文窗口使用率，在达到多级阈值时触发告警
 * 对应 Claude Code 中的 Auto Compact 触发前的告警逻辑
 */

export type AlertLevel = 'warn' | 'critical' | 'max';

export interface ThresholdConfig {
  warn: number;   // 0~1 比例
  critical: number;
  max: number;
}

export interface AlertOptions {
  maxTokens: number;
  thresholds: ThresholdConfig;
}

export interface AlertResult {
  level: AlertLevel;
  usedTokens: number;
  percent: number;
  message: string;
}

const LEVEL_ORDER: AlertLevel[] = ['warn', 'critical', 'max'];

export class ContextThresholdAlert {
  private readonly maxTokens: number;
  private readonly thresholds: ThresholdConfig;
  private firedAlerts: AlertResult[] = [];
  private firedLevels = new Set<AlertLevel>();

  constructor(options: AlertOptions) {
    this.maxTokens = options.maxTokens;
    this.thresholds = { ...options.thresholds };
  }

  getUsagePercent(usedTokens: number): number {
    return Math.min(usedTokens / this.maxTokens, 1.0);
  }

  check(usedTokens: number): AlertResult | null {
    const pct = this.getUsagePercent(usedTokens);

    // 从最高优先级向低检查，返回最高未触发的等级
    for (let i = LEVEL_ORDER.length - 1; i >= 0; i--) {
      const level = LEVEL_ORDER[i];
      const threshold = this.thresholds[level];
      if (pct > threshold && !this.firedLevels.has(level)) {
        const result: AlertResult = {
          level,
          usedTokens,
          percent: pct,
          message: `Context usage at ${(pct * 100).toFixed(1)}% (${usedTokens}/${this.maxTokens} tokens)`,
        };
        this.firedLevels.add(level);
        this.firedAlerts.push(result);
        return result;
      }
    }
    return null;
  }

  isAboveThreshold(usedTokens: number, level: AlertLevel): boolean {
    return this.getUsagePercent(usedTokens) > this.thresholds[level];
  }

  getFiredAlerts(): AlertResult[] {
    return [...this.firedAlerts];
  }

  reset(): void {
    this.firedAlerts = [];
    this.firedLevels.clear();
  }
}
