/**
 * 第1层：基础设施层 - BehaviorSubject
 *
 * 核心职责：
 * - Subject 的变体，必须有初始值
 * - 新订阅者立即收到当前值
 * - 始终保持最新值
 */

import { Subject } from './subject';

export class BehaviorSubject<T> extends Subject<T> {
  constructor(initialValue: T) {
    super(initialValue);
  }

  subscribe(
    next?: (value: T) => void,
    error?: (error: Error) => void,
    complete?: () => void
  ) {
    const subscription = super.subscribe(next, error, complete);
    if (next && this.hasValue()) {
      next(this.getValue()!);
    }
    return subscription;
  }
}
