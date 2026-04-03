/**
 * ToolConcurrencyLimiter
 *
 * 对应 Claude Code StreamingToolExecutor 的并发控制
 * - 普通并发安全工具：最多 maxConcurrent 个同时运行
 * - 非并发安全工具（如 Bash）：独占执行，需要所有普通槽都空闲
 */
export class ToolConcurrencyLimiter {
  private readonly _maxConcurrent: number;
  private readonly _activeIds: Set<string> = new Set();
  private _exclusiveId: string | null = null;

  constructor(maxConcurrent = 10) {
    this._maxConcurrent = maxConcurrent;
  }

  get maxConcurrent(): number {
    return this._maxConcurrent;
  }

  get activeCount(): number {
    return this._activeIds.size;
  }

  get isExclusiveLocked(): boolean {
    return this._exclusiveId !== null;
  }

  get activeIds(): Set<string> {
    return new Set(this._activeIds);
  }

  /** 申请一个普通并发槽（幂等，重复 id 不计两次） */
  acquire(id: string): void {
    this._activeIds.add(id);
  }

  release(id: string): void {
    this._activeIds.delete(id);
  }

  canAcquire(): boolean {
    return this._activeIds.size < this._maxConcurrent;
  }

  /** 申请独占锁（非并发安全工具） */
  acquireExclusive(id: string): void {
    this._exclusiveId = id;
  }

  releaseExclusive(_id: string): void {
    this._exclusiveId = null;
  }

  canAcquireExclusive(): boolean {
    return this._exclusiveId === null && this._activeIds.size === 0;
  }

  releaseAll(): void {
    this._activeIds.clear();
    this._exclusiveId = null;
  }
}
