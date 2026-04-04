/**
 * OfflineRangeQuery 离线范围查询处理器
 * - 收集所有查询后批量处理
 * - 按左端点分组，支持自定义答案类型
 */

export interface RangeQueryItem<T> {
  l: number;
  r: number;
  id: number;
  answer?: T;
}

export class OfflineRangeQuery<T> {
  private queries: RangeQueryItem<T>[] = [];
  private nextId = 0;

  add(l: number, r: number): number {
    const id = this.nextId++;
    this.queries.push({ l, r, id });
    return id;
  }

  // Process all queries using provided solver
  // Solver receives sorted queries and fills in answer
  process(arr: unknown[], solver: (queries: RangeQueryItem<T>[], arr: unknown[]) => void): T[] {
    const sorted = [...this.queries].sort((a, b) => a.l - b.l || a.r - b.r);
    solver(sorted, arr);
    const results = new Array<T>(this.nextId);
    for (const q of this.queries) {
      results[q.id] = q.answer as T;
    }
    return results;
  }

  get count(): number { return this.queries.length; }
}

// Example solver: range sum
export function rangeSumSolver(queries: RangeQueryItem<number>[], arr: unknown[]): void {
  const nums = arr as number[];
  for (const q of queries) {
    let sum = 0;
    for (let i = q.l; i <= q.r; i++) sum += nums[i];
    q.answer = sum;
  }
}
