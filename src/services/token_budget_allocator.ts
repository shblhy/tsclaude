/**
 * 第3层：服务层 - Token 预算分配器
 *
 * 对应 Claude Code 的上下文窗口 Token 预算管理
 * 管理系统提示词、工具定义、对话历史等各部分的 token 预算
 */

export class TokenBudgetAllocator {
  private _allocations = new Map<string, number>();

  constructor(readonly totalBudget: number) {}

  get remainingBudget(): number {
    return this.totalBudget - this.allocatedTotal;
  }

  get allocatedTotal(): number {
    let sum = 0;
    for (const v of this._allocations.values()) sum += v;
    return sum;
  }

  get usagePercent(): number {
    return (this.allocatedTotal / this.totalBudget) * 100;
  }

  get isExhausted(): boolean {
    return this.remainingBudget <= 0;
  }

  get slots(): string[] {
    return Array.from(this._allocations.keys());
  }

  allocate(slot: string, amount: number): number {
    const actual = Math.min(amount, this.remainingBudget);
    const existing = this._allocations.get(slot) ?? 0;
    this._allocations.set(slot, existing + actual);
    return actual;
  }

  getAllocation(slot: string): number {
    return this._allocations.get(slot) ?? 0;
  }

  release(slot: string): void {
    this._allocations.delete(slot);
  }

  canAllocate(amount: number): boolean {
    return this.remainingBudget >= amount;
  }

  reset(): void {
    this._allocations.clear();
  }
}
