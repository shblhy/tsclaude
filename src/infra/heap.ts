type Comparator<T> = (a: T, b: T) => number;

export class MinHeap<T> {
  private heap: T[] = [];
  private compare: Comparator<T>;

  constructor(comparator?: Comparator<T>) {
    this.compare = comparator || ((a: any, b: any) => a - b);
  }

  insert(value: T): void {
    this.heap.push(value);
    this.bubbleUp(this.heap.length - 1);
  }

  extractMin(): T | undefined {
    if (this.isEmpty()) return undefined;
    if (this.heap.length === 1) return this.heap.pop();

    const min = this.heap[0];
    this.heap[0] = this.heap.pop()!;
    this.bubbleDown(0);
    return min;
  }

  peek(): T | undefined {
    return this.heap[0];
  }

  isEmpty(): boolean {
    return this.heap.length === 0;
  }

  size(): number {
    return this.heap.length;
  }

  private bubbleUp(index: number): void {
    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);
      if (this.compare(this.heap[index], this.heap[parentIndex]) >= 0) break;
      [this.heap[index], this.heap[parentIndex]] = [this.heap[parentIndex], this.heap[index]];
      index = parentIndex;
    }
  }

  private bubbleDown(index: number): void {
    while (true) {
      const leftChild = 2 * index + 1;
      const rightChild = 2 * index + 2;
      let smallest = index;

      if (leftChild < this.heap.length && this.compare(this.heap[leftChild], this.heap[smallest]) < 0) {
        smallest = leftChild;
      }
      if (rightChild < this.heap.length && this.compare(this.heap[rightChild], this.heap[smallest]) < 0) {
        smallest = rightChild;
      }
      if (smallest === index) break;

      [this.heap[index], this.heap[smallest]] = [this.heap[smallest], this.heap[index]];
      index = smallest;
    }
  }
}

export class MaxHeap<T> {
  private minHeap: MinHeap<T>;

  constructor(comparator?: Comparator<T>) {
    const reverseComparator = comparator
      ? (a: T, b: T) => -comparator(a, b)
      : (a: any, b: any) => b - a;
    this.minHeap = new MinHeap(reverseComparator);
  }

  insert(value: T): void {
    this.minHeap.insert(value);
  }

  extractMax(): T | undefined {
    return this.minHeap.extractMin();
  }

  peek(): T | undefined {
    return this.minHeap.peek();
  }

  isEmpty(): boolean {
    return this.minHeap.isEmpty();
  }

  size(): number {
    return this.minHeap.size();
  }
}
