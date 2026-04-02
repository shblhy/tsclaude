/**
 * 第1层：基础设施层 - 异步任务队列
 *
 * 带并发控制的异步任务队列：
 * - 可配置并发数
 * - 优先级排序（高优先级先执行）
 * - 任务取消
 * - drain 等待所有完成
 * - 错误回调
 */

export interface QueueOptions {
  /** 最大并发数，默认 1 */
  concurrency?: number;
  /** 错误回调 */
  onError?: (error: Error) => void;
}

export interface TaskOptions {
  /** 优先级，越大越先执行，默认 0 */
  priority?: number;
}

export interface QueuedTask {
  id: string;
  priority: number;
}

interface InternalTask<T = any> {
  id: string;
  fn: () => Promise<T>;
  priority: number;
  cancelled: boolean;
  resolve: (value: T) => void;
  reject: (error: any) => void;
}

let nextId = 0;

export class TaskQueue {
  private concurrency: number;
  private onError?: (error: Error) => void;
  private queue: InternalTask<any>[] = [];
  private activeCount = 0;
  private drainResolvers: (() => void)[] = [];
  private paused = false;

  constructor(options: QueueOptions = {}) {
    this.concurrency = options.concurrency ?? 1;
    this.onError = options.onError;
  }

  /** 等待中的任务数 */
  get size(): number {
    return this.queue.filter(t => !t.cancelled).length;
  }

  /** 正在运行的任务数 */
  get running(): number {
    return this.activeCount;
  }

  /** 添加任务，返回 Promise */
  add<T>(fn: () => Promise<T>, options: TaskOptions = {}): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const id = `task_${++nextId}`;
      const task: InternalTask<T> = {
        id,
        fn,
        priority: options.priority ?? 0,
        cancelled: false,
        resolve,
        reject,
      };

      this.queue.push(task);
      this.queue.sort((a, b) => b.priority - a.priority);

      this.processNext();
    });
  }

  pause(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
    this.processNext();
  }

  /** 取消等待中的任务 */
  cancel(id: string): boolean {
    const task = this.queue.find(t => t.id === id && !t.cancelled);
    if (task) {
      task.cancelled = true;
      return true;
    }
    return false;
  }

  /** 清除所有等待中的任务，返回清除数量 */
  clear(): number {
    const count = this.queue.filter(t => !t.cancelled).length;
    for (const t of this.queue) {
      t.cancelled = true;
    }
    return count;
  }

  /** 等待所有任务完成 */
  async drain(): Promise<void> {
    if (this.activeCount === 0 && this.queue.every(t => t.cancelled)) {
      this.queue = [];
      return;
    }
    return new Promise(resolve => {
      this.drainResolvers.push(resolve);
      // 如果此时已经空了，立刻 resolve
      if (this.activeCount === 0 && this.queue.every(t => t.cancelled)) {
        this.resolveDrains();
      }
    });
  }

  private processNext(): void {
    if (this.paused) return;

    while (this.activeCount < this.concurrency) {
      const idx = this.queue.findIndex(t => !t.cancelled);
      if (idx === -1) break;

      const task = this.queue.splice(idx, 1)[0];
      this.queue = this.queue.filter(t => !t.cancelled);

      this.activeCount++;
      this.runTask(task);
    }
  }

  private async runTask(task: InternalTask<any>): Promise<void> {
    try {
      const result = await task.fn();
      task.resolve(result);
    } catch (err: any) {
      task.reject(err);
      if (this.onError) {
        this.onError(err instanceof Error ? err : new Error(String(err)));
      }
    } finally {
      this.activeCount--;
      if (this.activeCount === 0 && this.queue.every(t => t.cancelled)) {
        this.queue = [];
        this.resolveDrains();
      } else {
        this.processNext();
      }
    }
  }

  private resolveDrains(): void {
    const resolvers = this.drainResolvers.splice(0);
    for (const r of resolvers) r();
  }
}
