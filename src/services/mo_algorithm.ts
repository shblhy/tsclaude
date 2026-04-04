/**
 * MoAlgorithm Mo's算法
 * - 离线处理区间查询，O((n+q)sqrt(n))
 * - 使用块分解排序查询
 */

export interface RangeQuery {
  l: number;
  r: number;
  idx: number;
}

export interface MoState<T> {
  add(pos: number): void;
  remove(pos: number): void;
  getAnswer(): T;
}

export function moAlgorithm<T>(
  queries: Array<{ l: number; r: number }>,
  state: MoState<T>
): T[] {
  const n = queries.length;
  const answers = new Array<T>(n);
  if (n === 0) return answers;

  const maxR = Math.max(...queries.map(q => q.r));
  const block = Math.max(1, Math.ceil(Math.sqrt(maxR + 1)));

  const sorted: RangeQuery[] = queries.map((q, i) => ({ l: q.l, r: q.r, idx: i }));
  sorted.sort((a, b) => {
    const ba = Math.floor(a.l / block);
    const bb = Math.floor(b.l / block);
    if (ba !== bb) return ba - bb;
    return (ba & 1) ? b.r - a.r : a.r - b.r;
  });

  let curL = 0, curR = -1;
  for (const q of sorted) {
    while (curR < q.r) state.add(++curR);
    while (curL > q.l) state.add(--curL);
    while (curR > q.r) state.remove(curR--);
    while (curL < q.l) state.remove(curL++);
    answers[q.idx] = state.getAnswer();
  }
  return answers;
}
