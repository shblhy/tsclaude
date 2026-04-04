/**
 * LFU Cache (Least Frequently Used) - O(1) get/put using doubly-linked list per frequency bucket.
 * On tie in frequency, evicts the least recently used (LRU) item.
 */

interface Node<K, V> {
  key: K;
  value: V;
  freq: number;
  prev: Node<K, V> | null;
  next: Node<K, V> | null;
}

class FreqList<K, V> {
  head: Node<K, V>;
  tail: Node<K, V>;
  size = 0;

  constructor() {
    this.head = { key: null as any, value: null as any, freq: 0, prev: null, next: null };
    this.tail = { key: null as any, value: null as any, freq: 0, prev: null, next: null };
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  addToFront(node: Node<K, V>) {
    node.next = this.head.next;
    node.prev = this.head;
    this.head.next!.prev = node;
    this.head.next = node;
    this.size++;
  }

  remove(node: Node<K, V>) {
    node.prev!.next = node.next;
    node.next!.prev = node.prev;
    this.size--;
  }

  removeLast(): Node<K, V> | null {
    if (this.size === 0) return null;
    const node = this.tail.prev!;
    this.remove(node);
    return node;
  }
}

export class LFUCache<K, V> {
  private capacity: number;
  private minFreq = 0;
  private keyMap = new Map<K, Node<K, V>>();
  private freqMap = new Map<number, FreqList<K, V>>();

  constructor(capacity: number) {
    this.capacity = capacity;
  }

  get size(): number {
    return this.keyMap.size;
  }

  get(key: K): V | undefined {
    const node = this.keyMap.get(key);
    if (!node) return undefined;
    this.increment(node);
    return node.value;
  }

  put(key: K, value: V): void {
    if (this.capacity <= 0) return;
    if (this.keyMap.has(key)) {
      const node = this.keyMap.get(key)!;
      node.value = value;
      this.increment(node);
      return;
    }
    if (this.keyMap.size >= this.capacity) {
      const minList = this.freqMap.get(this.minFreq);
      const evicted = minList?.removeLast();
      if (evicted) this.keyMap.delete(evicted.key);
    }
    const node: Node<K, V> = { key, value, freq: 1, prev: null, next: null };
    this.keyMap.set(key, node);
    this.getOrCreateList(1).addToFront(node);
    this.minFreq = 1;
  }

  private increment(node: Node<K, V>) {
    const oldFreq = node.freq;
    this.freqMap.get(oldFreq)?.remove(node);
    node.freq++;
    this.getOrCreateList(node.freq).addToFront(node);
    if (this.minFreq === oldFreq && this.freqMap.get(oldFreq)?.size === 0) {
      this.minFreq++;
    }
  }

  private getOrCreateList(freq: number): FreqList<K, V> {
    if (!this.freqMap.has(freq)) this.freqMap.set(freq, new FreqList());
    return this.freqMap.get(freq)!;
  }
}
