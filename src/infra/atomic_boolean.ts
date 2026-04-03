/**
 * 第1层：基础设施层 - AtomicBoolean
 *
 * 核心职责：
 * - 原子布尔操作，保证操作的原子性
 * - 支持 CAS（Compare-And-Set）操作
 * - 提供原子切换操作
 */

export class AtomicBoolean {
  private value: boolean;

  constructor(initialValue: boolean = false) {
    this.value = initialValue;
  }

  get(): boolean {
    return this.value;
  }

  set(newValue: boolean): void {
    this.value = newValue;
  }

  getAndSet(newValue: boolean): boolean {
    const old = this.value;
    this.value = newValue;
    return old;
  }

  compareAndSet(expect: boolean, update: boolean): boolean {
    if (this.value === expect) {
      this.value = update;
      return true;
    }
    return false;
  }

  toggle(): void {
    this.value = !this.value;
  }

  getAndToggle(): boolean {
    const old = this.value;
    this.value = !this.value;
    return old;
  }
}
