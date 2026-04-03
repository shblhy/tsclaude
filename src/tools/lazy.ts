/**
 * 第4层：工具层 - 延迟计算工具
 *
 * 对应 Claude Code 的 src/tools/lazy.ts
 *
 * 功能：
 * - 延迟计算值，只在首次访问时执行
 * - 缓存计算结果，避免重复计算
 * - 支持 reset 重新计算
 * - 支持 map 转换
 */

export class Lazy<T> {
  private computed = false;
  private cachedValue?: T;

  constructor(private factory: () => T) {}

  value(): T {
    if (!this.computed) {
      this.cachedValue = this.factory();
      this.computed = true;
    }
    return this.cachedValue!;
  }

  isComputed(): boolean {
    return this.computed;
  }

  reset(): void {
    this.computed = false;
    this.cachedValue = undefined;
  }

  map<U>(fn: (value: T) => U): Lazy<U> {
    return new Lazy(() => fn(this.value()));
  }
}
