/**
 * ARCCache 自适应替换缓存 (Adaptive Replacement Cache)
 * - 平衡频繁和最近使用的条目
 * - 使用T1(最近)+T2(频繁)和B1+B2历史记录
 */

export class ARCCache<K, V> {
  private t1: Map<K, V> = new Map();
  private t2: Map<K, V> = new Map();
  private b1: Set<K> = new Set();
  private b2: Set<K> = new Set();
  private p = 0;

  constructor(private c: number) {}

  get(key: K): V | undefined {
    if (this.t1.has(key)) {
      const val = this.t1.get(key)!;
      this.t1.delete(key);
      this.t2.set(key, val);
      return val;
    }
    if (this.t2.has(key)) {
      // Move to end (most recent in T2)
      const val = this.t2.get(key)!;
      this.t2.delete(key);
      this.t2.set(key, val);
      return val;
    }
    return undefined;
  }

  set(key: K, value: V): void {
    if (this.t1.has(key) || this.t2.has(key)) {
      if (this.t1.has(key)) this.t1.delete(key);
      else this.t2.delete(key);
      this.t2.set(key, value);
      return;
    }

    if (this.b1.has(key)) {
      this.p = Math.min(this.c, this.p + Math.max(1, this.b2.size / this.b1.size));
      this.replace(key);
      this.b1.delete(key);
      this.t2.set(key, value);
      return;
    }

    if (this.b2.has(key)) {
      this.p = Math.max(0, this.p - Math.max(1, this.b1.size / this.b2.size));
      this.replace(key);
      this.b2.delete(key);
      this.t2.set(key, value);
      return;
    }

    if (this.t1.size + this.b1.size >= this.c) {
      if (this.t1.size < this.c) {
        const oldest = this.b1.values().next().value;
        if (oldest !== undefined) this.b1.delete(oldest);
        this.replace(key);
      } else {
        const oldest = this.t1.keys().next().value;
        if (oldest !== undefined) this.t1.delete(oldest);
      }
    }
    this.t1.set(key, value);
  }

  private replace(key: K): void {
    if (this.t1.size > 0 && (this.t1.size > this.p || (this.b2.has(key) && this.t1.size === this.p))) {
      const oldest = this.t1.keys().next().value;
      if (oldest !== undefined) {
        this.t1.delete(oldest);
        this.b1.add(oldest);
      }
    } else if (this.t2.size > 0) {
      const oldest = this.t2.keys().next().value;
      if (oldest !== undefined) {
        this.t2.delete(oldest);
        this.b2.add(oldest);
      }
    }
  }

  has(key: K): boolean { return this.t1.has(key) || this.t2.has(key); }
  get size(): number { return this.t1.size + this.t2.size; }
}
