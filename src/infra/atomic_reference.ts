/**
 * 第1层：基础设施层 - AtomicReference
 *
 * 核心职责：
 * - 原子引用操作，保证引用更新的原子性
 * - 支持 CAS（Compare-And-Set）操作
 * - 按引用比较，不是按值比较
 */

export class AtomicReference<T> {
  private value: T | null;

  constructor(initialValue: T | null = null) {
    this.value = initialValue;
  }

  get(): T | null {
    return this.value;
  }

  set(newValue: T | null): void {
    this.value = newValue;
  }

  getAndSet(newValue: T | null): T | null {
    const old = this.value;
    this.value = newValue;
    return old;
  }

  compareAndSet(expect: T | null, update: T | null): boolean {
    if (this.value === expect) {
      this.value = update;
      return true;
    }
    return false;
  }
}
