/**
 * CostBudgetAlarm - API 费用预算报警器
 *
 * 跟踪累计 API 费用，在接近或超过预设限制时发出警告。
 * 对应 Claude Code 中 spendLimit / costBudget 相关的报警逻辑。
 */

export interface CostBudgetAlarmOptions {
  dailyLimitUsd: number;
  warnThresholdPct: number; // e.g. 80 means warn at 80% usage
}

export type AlarmStatus = 'ok' | 'warn' | 'over';

export class CostBudgetAlarm {
  private readonly limit: number;
  private readonly warnPct: number;
  private _spent: number = 0;

  constructor(options: CostBudgetAlarmOptions) {
    this.limit = options.dailyLimitUsd;
    this.warnPct = options.warnThresholdPct;
  }

  /** 记录一笔费用 (USD) */
  record(amountUsd: number): void {
    this._spent += amountUsd;
  }

  /** 当前已花费金额 (USD) */
  spentUsd(): number {
    return this._spent;
  }

  /** 是否已超出预算 */
  isOverBudget(): boolean {
    return this._spent > this.limit;
  }

  /** 是否达到警告阈值（但未超出）*/
  isWarnLevel(): boolean {
    return !this.isOverBudget() && this.percentUsed() >= this.warnPct;
  }

  /** 剩余预算 (USD)，最小为 0 */
  remainingUsd(): number {
    return Math.max(0, this.limit - this._spent);
  }

  /** 已使用的百分比 (0-100) */
  percentUsed(): number {
    return (this._spent / this.limit) * 100;
  }

  /** 重置已花费金额 */
  reset(): void {
    this._spent = 0;
  }

  /** 当前告警状态 */
  status(): AlarmStatus {
    if (this.isOverBudget()) return 'over';
    if (this.isWarnLevel()) return 'warn';
    return 'ok';
  }

  /** 人类可读摘要 */
  summary(): string {
    return (
      `Spent $${this._spent.toFixed(4)} of $${this.limit.toFixed(2)} ` +
      `(${this.percentUsed().toFixed(1)}%) — status: ${this.status()}`
    );
  }
}
