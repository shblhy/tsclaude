/**
 * SparseArray - 稀疏数组
 *
 * 内存高效的稀疏数组实现，只存储非空/非默认值的元素，
 * 适用于大量空值的场景（如稀疏矩阵、点云数据等）。
 */

export class SparseArray<T> {
  private data = new Map<number, T>();
  private _length: number = 0;
  private readonly defaultValue: T | undefined;

  constructor(defaultValue?: T) {
    this.defaultValue = defaultValue;
  }

  /** 设置指定位置的值 */
  set(index: number, value: T): void {
    if (index < 0) throw new RangeError('Index cannot be negative');
    this.data.set(index, value);
    if (index >= this._length) this._length = index + 1;
  }

  /** 获取指定位置的值（不存在返回默认值） */
  get(index: number): T | undefined {
    return this.data.has(index) ? this.data.get(index) : this.defaultValue;
  }

  /** 删除指定位置的值 */
  delete(index: number): boolean {
    const deleted = this.data.delete(index);
    if (deleted && index === this._length - 1) {
      // 重新计算 length
      this._length = this.data.size === 0 ? 0 : Math.max(...this.data.keys()) + 1;
    }
    return deleted;
  }

  /** 检查位置是否有非默认值 */
  has(index: number): boolean {
    return this.data.has(index);
  }

  /** 获取逻辑长度（最大索引 + 1） */
  get length(): number {
    return this._length;
  }

  /** 获取实际存储的元素数量 */
  get count(): number {
    return this.data.size;
  }

  /** 获取所有非空索引（升序） */
  indices(): number[] {
    return Array.from(this.data.keys()).sort((a, b) => a - b);
  }

  /** 获取所有非空条目 [index, value][] */
  entries(): [number, T][] {
    return this.indices().map(i => [i, this.data.get(i)!]);
  }

  /** 清空 */
  clear(): void {
    this.data.clear();
    this._length = 0;
  }

  /** 将稀疏数组转为密集数组（空位填充默认值） */
  toDense(): (T | undefined)[] {
    const result: (T | undefined)[] = new Array(this._length).fill(this.defaultValue);
    for (const [i, v] of this.data) {
      result[i] = v;
    }
    return result;
  }
}
