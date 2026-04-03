/**
 * ObjectPool - 对象池
 *
 * 复用昂贵对象，避免频繁创建销毁，支持：
 * - 预分配对象
 * - 借出 / 归还
 * - 最大池容量限制
 * - 对象重置钩子
 */

export interface ObjectPoolOptions<T> {
  /** 创建新对象的工厂函数 */
  factory: () => T;
  /** 归还时重置对象（可选） */
  reset?: (obj: T) => void;
  /** 池最大容量（默认 10） */
  maxSize?: number;
  /** 预填充数量（默认 0） */
  initialSize?: number;
}

export class ObjectPool<T> {
  private pool: T[] = [];
  private inUse = 0;
  private readonly factory: () => T;
  private readonly reset?: (obj: T) => void;
  private readonly maxSize: number;

  constructor(options: ObjectPoolOptions<T>) {
    this.factory = options.factory;
    this.reset = options.reset;
    this.maxSize = options.maxSize ?? 10;
    const init = options.initialSize ?? 0;
    for (let i = 0; i < init; i++) {
      this.pool.push(this.factory());
    }
  }

  /** 借出一个对象 */
  acquire(): T {
    let obj: T;
    if (this.pool.length > 0) {
      obj = this.pool.pop()!;
    } else {
      obj = this.factory();
    }
    this.inUse++;
    return obj;
  }

  /** 归还一个对象到池中 */
  release(obj: T): void {
    this.inUse = Math.max(0, this.inUse - 1);
    if (this.pool.length < this.maxSize) {
      if (this.reset) this.reset(obj);
      this.pool.push(obj);
    }
  }

  /** 当前池中空闲对象数 */
  get size(): number {
    return this.pool.length;
  }

  /** 当前借出中的对象数 */
  get activeCount(): number {
    return this.inUse;
  }

  /** 清空池 */
  clear(): void {
    this.pool = [];
  }
}
