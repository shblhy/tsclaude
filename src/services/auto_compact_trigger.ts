/**
 * 第3层：服务层 - 上下文自动压缩触发器
 *
 * 功能：
 * 1. 监控上下文使用率，按阈值分级触发（warning/critical/emergency）
 * 2. 消息数量阈值触发
 * 3. 冷却期防重复触发
 * 4. 手动强制触发接口
 * 5. 简单 EventEmitter 接口
 */

export type TriggerLevel = 'warning' | 'critical' | 'emergency';
export type TriggerReason = 'usage_rate' | 'message_count' | 'forced';

export interface TriggerEvent {
  level: TriggerLevel;
  reason: TriggerReason;
  usageRate: number;
  messageCount: number;
  forced: boolean;
  triggeredAt: number;
}

export interface CheckInput {
  usageRate: number;
  messageCount: number;
}

export interface AutoCompactTriggerOptions {
  /** 使用率触发阈值（默认 0.8） */
  usageThreshold?: number;
  /** 消息数量触发阈值（默认 50） */
  messageCountThreshold?: number;
  /** 冷却期（ms），默认 30 秒 */
  cooldownMs?: number;
}

type TriggerHandler = (event: TriggerEvent) => void;

export class AutoCompactTrigger {
  private readonly _usageThreshold: number;
  private readonly _messageCountThreshold: number;
  private readonly _cooldownMs: number;

  private _lastTriggerTime = 0;
  private _handlers: TriggerHandler[] = [];

  constructor(options: AutoCompactTriggerOptions = {}) {
    this._usageThreshold = options.usageThreshold ?? 0.8;
    this._messageCountThreshold = options.messageCountThreshold ?? 50;
    this._cooldownMs = options.cooldownMs ?? 30_000;
  }

  on(_: 'trigger', handler: TriggerHandler): void {
    this._handlers.push(handler);
  }

  /**
   * 检查当前状态，必要时触发压缩事件
   */
  check(input: CheckInput): void {
    if (!this.shouldTrigger(input)) return;

    const now = Date.now();
    if (now - this._lastTriggerTime < this._cooldownMs) return;

    const reason: TriggerReason = input.usageRate >= this._usageThreshold
      ? 'usage_rate'
      : 'message_count';

    this._fire(input, reason, false);
  }

  /**
   * 判断当前状态是否应该触发（不考虑冷却期）
   */
  shouldTrigger(input: CheckInput): boolean {
    return (
      input.usageRate >= this._usageThreshold ||
      input.messageCount >= this._messageCountThreshold
    );
  }

  /**
   * 强制触发，跳过冷却期
   */
  forceTrigger(usageRate = 0, messageCount = 0): void {
    this._fire({ usageRate, messageCount }, 'forced', true);
  }

  /**
   * 重置触发计时（允许下次立即触发）
   */
  reset(): void {
    this._lastTriggerTime = 0;
  }

  // ── private ──────────────────────────────────────────

  private _level(usageRate: number): TriggerLevel {
    if (usageRate >= 0.97) return 'emergency';
    if (usageRate >= 0.88) return 'critical';
    return 'warning';
  }

  private _fire(input: CheckInput, reason: TriggerReason, forced: boolean): void {
    this._lastTriggerTime = Date.now();
    const event: TriggerEvent = {
      level: this._level(input.usageRate),
      reason,
      usageRate: input.usageRate,
      messageCount: input.messageCount,
      forced,
      triggeredAt: this._lastTriggerTime,
    };
    for (const h of this._handlers) h(event);
  }
}
