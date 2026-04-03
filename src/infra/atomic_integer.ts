/**
 * 第1层：基础设施层 - AtomicInteger
 *
 * 核心职责：
 * - 原子整数操作，保证操作的原子性
 * - 支持 CAS（Compare-And-Set）操作
 * - 提供常用的原子递增、递减、加法等操作
 */

export class AtomicInteger {
  private value: number;

  constructor(initialValue: number = 0) {
    this.value = initialValue;
  }

  get(): number {
    return this.value;
  }

  set(newValue: number): void {
    this.value = newValue;
  }

  getAndSet(newValue: number): number {
    const old = this.value;
    this.value = newValue;
    return old;
  }

  compareAndSet(expect: number, update: number): boolean {
    if (this.value === expect) {
      this.value = update;
      return true;
    }
    return false;
  }

  incrementAndGet(): number {
    return ++this.value;
  }

  decrementAndGet(): number {
    return --this.value;
  }

  getAndIncrement(): number {
    return this.value++;
  }

  getAndDecrement(): number {
    return this.value--;
  }

  addAndGet(delta: number): number {
    this.value += delta;
    return this.value;
  }

  getAndAdd(delta: number): number {
    const old = this.value;
    this.value += delta;
    return old;
  }
}
