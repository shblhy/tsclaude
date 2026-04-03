/**
 * 第1层：基础设施层 - Subject
 *
 * 核心职责：
 * - 既是 Observable 又是 Observer
 * - 可主动推送值
 * - 存储当前值
 * - 支持转换为 Observable
 */

import { Observable } from './observable';

export class Subject<T> extends Observable<T> {
  private value?: T;
  private hasVal = false;

  constructor(initialValue?: T) {
    super();
    if (initialValue !== undefined) {
      this.value = initialValue;
      this.hasVal = true;
    }
  }

  next(value: T): void {
    this.value = value;
    this.hasVal = true;
    super.next(value);
  }

  getValue(): T | undefined {
    return this.value;
  }

  hasValue(): boolean {
    return this.hasVal;
  }

  asObservable(): Observable<T> {
    const obs = new Observable<T>();
    this.subscribe(v => obs.next(v));
    return obs;
  }
}
