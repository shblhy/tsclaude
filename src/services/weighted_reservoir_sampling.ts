/**
 * Weighted Reservoir Sampling
 * Algorithm A-Res (Efraimidis & Spirakis 2006):
 * Assign key = u^(1/w) for random u in (0,1], keep top-k keys.
 * Enables single-pass O(n log k) weighted sampling without replacement.
 */

export interface WeightedItem<T> {
  value: T;
  weight: number;
}

export function weightedReservoirSample<T>(
  items: WeightedItem<T>[],
  k: number,
): T[] {
  return efraimidisSpiral(items, k);
}

export function efraimidisSpiral<T>(
  items: WeightedItem<T>[],
  k: number,
): T[] {
  const heap: Array<{ key: number; value: T }> = [];

  for (const item of items) {
    if (item.weight <= 0) continue;
    const u = Math.random();
    const key = Math.pow(u, 1 / item.weight);
    if (heap.length < k) {
      heap.push({ key, value: item.value });
      if (heap.length === k) heapify(heap);
    } else if (heap.length > 0 && key > heap[0].key) {
      heap[0] = { key, value: item.value };
      siftDown(heap, 0);
    }
  }

  return heap.map(h => h.value);
}

export function reservoirSampleK<T>(arr: T[], k: number): T[] {
  const reservoir = arr.slice(0, Math.min(k, arr.length));
  for (let i = k; i < arr.length; i++) {
    const j = Math.floor(Math.random() * (i + 1));
    if (j < k) reservoir[j] = arr[i];
  }
  return reservoir;
}

function heapify<T>(heap: Array<{ key: number; value: T }>): void {
  for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i--) {
    siftDown(heap, i);
  }
}

function siftDown<T>(heap: Array<{ key: number; value: T }>, i: number): void {
  const n = heap.length;
  while (true) {
    let smallest = i;
    const left = 2 * i + 1;
    const right = 2 * i + 2;
    if (left < n && heap[left].key < heap[smallest].key) smallest = left;
    if (right < n && heap[right].key < heap[smallest].key) smallest = right;
    if (smallest === i) break;
    [heap[i], heap[smallest]] = [heap[smallest], heap[i]];
    i = smallest;
  }
}
