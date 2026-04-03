/**
 * 第1层：基础设施层 - ReplaySubject
 *
 * 核心职责：
 * - Subject 的变体，缓存历史值
 * - 新订阅者收到缓存的所有值
 * - 支持限制缓存大小
 */

import { Subject } from './subject';

export class ReplaySubject<T> extends Subject<T> {
  private buffer: T[] = [];

  constructor(private bufferSize: number = Infinity) {
    super();
  }

  next(value: T): void {
    this.buffer.push(value);
    if (this.buffer.length > this.bufferSize) {
      this.buffer.shift();
    }
    super.next(value);
  }

  subscribe(
    next?: (value: T) => void,
    error?: (error: Error) => void,
    complete?: () => void
  ) {
    const subscription = super.subscribe(next, error, complete);
    if (next) {
      for (const value of this.buffer) {
        next(value);
      }
    }
    return subscription;
  }
}
