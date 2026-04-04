// 2Q Cache (Two-Queue Cache) - improves on LRU by separating one-time vs recurring accesses
// Items enter "in" FIFO queue on first access; promoted to "main" LRU on second access
// Items evicted from "in" queue go to "out" ghost queue; if re-requested from "out", go to main
// Avoids LRU cache pollution from one-time sequential scans

class ListNode<K, V> {
  constructor(
    public key: K,
    public value: V,
    public prev: ListNode<K, V> | null = null,
    public next: ListNode<K, V> | null = null,
  ) {}
}

class LRUList<K, V> {
  private head: ListNode<K, V>;
  private tail: ListNode<K, V>;
  size = 0;

  constructor() {
    this.head = new ListNode<K, V>(null as any, null as any);
    this.tail = new ListNode<K, V>(null as any, null as any);
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  addFront(node: ListNode<K, V>): void {
    node.next = this.head.next;
    node.prev = this.head;
    this.head.next!.prev = node;
    this.head.next = node;
    this.size++;
  }

  remove(node: ListNode<K, V>): void {
    node.prev!.next = node.next;
    node.next!.prev = node.prev;
    this.size--;
  }

  removeLast(): ListNode<K, V> | null {
    if (this.tail.prev === this.head) return null;
    const node = this.tail.prev!;
    this.remove(node);
    return node;
  }
}

export class TwoQCache<K, V> {
  private capacity: number;
  private inCapacity: number;
  private inQueue: Map<K, ListNode<K, V>>;
  private inList: LRUList<K, V>;
  private outSet: Set<K>;
  private mainMap: Map<K, ListNode<K, V>>;
  private mainList: LRUList<K, V>;

  constructor(capacity: number, inCapacity?: number) {
    this.capacity = capacity;
    this.inCapacity = inCapacity ?? (Math.floor(capacity / 4) || 1);
    this.inQueue = new Map();
    this.inList = new LRUList();
    this.outSet = new Set();
    this.mainMap = new Map();
    this.mainList = new LRUList();
  }

  get(key: K): V | undefined {
    // Check main LRU
    if (this.mainMap.has(key)) {
      const node = this.mainMap.get(key)!;
      this.mainList.remove(node);
      this.mainList.addFront(node);
      return node.value;
    }
    // Check in-queue (first-time items)
    if (this.inQueue.has(key)) {
      return this.inQueue.get(key)!.value;
    }
    return undefined;
  }

  set(key: K, value: V): void {
    // Already in main — update and move to front
    if (this.mainMap.has(key)) {
      const node = this.mainMap.get(key)!;
      node.value = value;
      this.mainList.remove(node);
      this.mainList.addFront(node);
      return;
    }

    // In out-ghost or in-queue — promote to main
    if (this.outSet.has(key) || this.inQueue.has(key)) {
      if (this.inQueue.has(key)) {
        const old = this.inQueue.get(key)!;
        this.inList.remove(old);
        this.inQueue.delete(key);
      } else {
        this.outSet.delete(key);
      }
      this.admitToMain(key, value);
      return;
    }

    // New item — add to in-queue
    if (this.inList.size >= this.inCapacity) {
      const evicted = this.inList.removeLast();
      if (evicted) {
        this.inQueue.delete(evicted.key);
        this.outSet.add(evicted.key);
      }
    }
    const node = new ListNode(key, value);
    this.inList.addFront(node);
    this.inQueue.set(key, node);
  }

  private admitToMain(key: K, value: V): void {
    const mainCapacity = this.capacity - this.inCapacity;
    if (this.mainList.size >= mainCapacity) {
      const evicted = this.mainList.removeLast();
      if (evicted) this.mainMap.delete(evicted.key);
    }
    const node = new ListNode(key, value);
    this.mainList.addFront(node);
    this.mainMap.set(key, node);
  }

  has(key: K): boolean {
    return this.mainMap.has(key) || this.inQueue.has(key);
  }

  delete(key: K): void {
    if (this.mainMap.has(key)) {
      const node = this.mainMap.get(key)!;
      this.mainList.remove(node);
      this.mainMap.delete(key);
    } else if (this.inQueue.has(key)) {
      const node = this.inQueue.get(key)!;
      this.inList.remove(node);
      this.inQueue.delete(key);
    }
  }

  size(): number {
    return this.mainMap.size + this.inQueue.size;
  }
}
