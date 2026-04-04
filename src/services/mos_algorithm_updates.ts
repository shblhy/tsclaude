/**
 * MoAlgorithmWithUpdates 带更新的Mo算法
 * - 支持点更新和区间查询
 * - 使用三维排序，O(n^(5/3))
 */

export interface UpdateQuery {
  type: 'query' | 'update';
  l?: number;
  r?: number;
  pos?: number;
  val?: number;
  time?: number;
  idx?: number;
}

export class MoWithUpdates {
  private arr: number[];
  private updates: Array<{ pos: number; oldVal: number; newVal: number }> = [];
  private pendingUpdates: Array<{ pos: number; val: number }> = [];
  private queries: Array<{ l: number; r: number; t: number; idx: number }> = [];

  constructor(arr: number[]) {
    this.arr = [...arr];
  }

  addUpdate(pos: number, val: number): void {
    this.pendingUpdates.push({ pos, val });
  }

  addQuery(l: number, r: number): number {
    const idx = this.queries.length;
    this.queries.push({ l, r, t: this.pendingUpdates.length - 1, idx });
    return idx;
  }

  // Process all queries, returns sum for each query
  processSumQueries(): number[] {
    const arr = [...this.arr];
    const updates: Array<{ pos: number; oldVal: number; newVal: number }> = [];
    for (const u of this.pendingUpdates) {
      updates.push({ pos: u.pos, oldVal: arr[u.pos], newVal: u.val });
      arr[u.pos] = u.val;
    }

    // Reset arr
    const workArr = [...this.arr];

    const n = workArr.length;
    const block = Math.max(1, Math.ceil(Math.cbrt(n * n)));
    const sorted = [...this.queries].sort((a, b) => {
      const ba = Math.floor(a.l / block), bb = Math.floor(b.l / block);
      if (ba !== bb) return ba - bb;
      const ra = Math.floor(a.r / block), rb = Math.floor(b.r / block);
      if (ra !== rb) return (ba & 1) ? rb - ra : ra - rb;
      return (ra & 1) ? b.t - a.t : a.t - b.t;
    });

    const results = new Array<number>(this.queries.length);
    let curL = 0, curR = -1, curT = -1;
    let sum = 0;
    const freq = new Array(n).fill(0);
    const add = (pos: number) => { sum += workArr[pos]; };
    const rem = (pos: number) => { sum -= workArr[pos]; };

    for (const q of sorted) {
      while (curT < q.t) {
        curT++;
        const u = updates[curT];
        if (curL <= u.pos && u.pos <= curR) sum += u.newVal - u.oldVal;
        workArr[u.pos] = u.newVal;
      }
      while (curT > q.t) {
        const u = updates[curT];
        if (curL <= u.pos && u.pos <= curR) sum += u.oldVal - u.newVal;
        workArr[u.pos] = u.oldVal;
        curT--;
      }
      while (curR < q.r) add(++curR);
      while (curL > q.l) add(--curL);
      while (curR > q.r) rem(curR--);
      while (curL < q.l) rem(curL++);
      results[q.idx] = sum;
    }
    return results;
  }
}
