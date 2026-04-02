/**
 * 第1层：基础设施层 - 异步推送流
 *
 * 对应 Claude Code 的 stream.ts
 *
 * 核心职责：
 * - 实现 AsyncIterator 接口的推送流
 * - 生产者通过 enqueue/done/error 推送数据
 * - 消费者通过 for-await-of 消费数据
 * - 单次迭代限制（防止多消费者竞争）
 * - 支持 return 回调（提前终止时清理资源）
 */

export class AsyncStream<T> implements AsyncIterator<T> {
  private readonly queue: T[] = [];
  private readResolve?: (value: IteratorResult<T>) => void;
  private readReject?: (error: unknown) => void;
  private isDone: boolean = false;
  private hasError: unknown | undefined;
  private started = false;

  constructor(private readonly returned?: () => void) {}

  [Symbol.asyncIterator](): AsyncIterableIterator<T> {
    if (this.started) {
      throw new Error('Stream can only be iterated once');
    }
    this.started = true;
    return this;
  }

  next(): Promise<IteratorResult<T, unknown>> {
    if (this.queue.length > 0) {
      return Promise.resolve({
        done: false,
        value: this.queue.shift()!,
      });
    }
    if (this.isDone) {
      return Promise.resolve({ done: true, value: undefined });
    }
    if (this.hasError) {
      return Promise.reject(this.hasError);
    }
    return new Promise<IteratorResult<T>>((resolve, reject) => {
      this.readResolve = resolve;
      this.readReject = reject;
    });
  }

  /** 推送一个值到流中 */
  enqueue(value: T): void {
    if (this.readResolve) {
      const resolve = this.readResolve;
      this.readResolve = undefined;
      this.readReject = undefined;
      resolve({ done: false, value });
    } else {
      this.queue.push(value);
    }
  }

  /** 标记流结束 */
  done(): void {
    this.isDone = true;
    if (this.readResolve) {
      const resolve = this.readResolve;
      this.readResolve = undefined;
      this.readReject = undefined;
      resolve({ done: true, value: undefined });
    }
  }

  /** 推送错误到流中 */
  error(error: unknown): void {
    this.hasError = error;
    if (this.readReject) {
      const reject = this.readReject;
      this.readResolve = undefined;
      this.readReject = undefined;
      reject(error);
    }
  }

  /** 提前终止迭代（for-await break 时调用） */
  return(): Promise<IteratorResult<T, unknown>> {
    this.isDone = true;
    if (this.returned) {
      this.returned();
    }
    return Promise.resolve({ done: true, value: undefined });
  }
}
