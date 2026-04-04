/**
 * Segmented LRU (SLRU) Cache.
 * Uses two segments: probationary and protected.
 * New items enter probationary; items accessed in probationary move to protected.
 * Eviction happens from probationary first; items demoted from protected go to probationary.
 */

class DLinkedNode<K, V> {
  key: K;
  value: V;
  prev: DLinkedNode<K, V> | null = null;
  next: DLinkedNode<K, V> | null = null;
  constructor(key: K, value: V) {
    this.key = key;
    this.value = value;
  }
}

class LRUList<K, V> {
  head: DLinkedNode<K, V>;
  tail: DLinkedNode<K, V>;
  size = 0;

  constructor() {
    this.head = new DLinkedNode<K, V>(null as K, null as V);
    this.tail = new DLinkedNode<K, V>(null as K, null as V);
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  addToFront(node: DLinkedNode<K, V>): void {
    node.next = this.head.next;
    node.prev = this.head;
    this.head.next!.prev = node;
    this.head.next = node;
    this.size++;
  }

  remove(node: DLinkedNode<K, V>): void {
    node.prev!.next = node.next;
    node.next!.prev = node.prev;
    node.prev = null;
    node.next = null;
    this.size--;
  }

  removeTail(): DLinkedNode<K, V> | null {
    if (this.tail.prev === this.head) return null;
    const node = this.tail.prev!;
    this.remove(node);
    return node;
  }
}

export class SLRUCache<K, V> {
  private probationary: LRUList<K, V>;
  private protected: LRUList<K, V>;
  private map: Map<K, { node: DLinkedNode<K, V>; segment: 'prob' | 'prot' }>;
  private probMax: number;
  private protMax: number;

  constructor(probationaryCapacity: number, protectedCapacity: number) {
    this.probMax = probationaryCapacity;
    this.protMax = protectedCapacity;
    this.probationary = new LRUList();
    this.protected = new LRUList();
    this.map = new Map();
  }

  get(key: K): V | undefined {
    const entry = this.map.get(key);
    if (!entry) return undefined;
    const { node, segment } = entry;
    if (segment === 'prob') {
      // Promote to protected
      this.probationary.remove(node);
      this.protected.addToFront(node);
      entry.segment = 'prot';
      // If protected is over capacity, demote tail to probationary
      if (this.protected.size > this.protMax) {
        const demoted = this.protected.removeTail()!;
        this.probationary.addToFront(demoted);
        this.map.get(demoted.key)!.segment = 'prob';
        // Check probationary capacity
        this.evictFromProbationary();
      }
    } else {
      // Move to front of protected
      this.protected.remove(node);
      this.protected.addToFront(node);
    }
    return node.value;
  }

  set(key: K, value: V): void {
    const entry = this.map.get(key);
    if (entry) {
      entry.node.value = value;
      // Move to front of its segment
      if (entry.segment === 'prob') {
        this.probationary.remove(entry.node);
        this.probationary.addToFront(entry.node);
      } else {
        this.protected.remove(entry.node);
        this.protected.addToFront(entry.node);
      }
      return;
    }
    // New item goes to probationary
    const node = new DLinkedNode(key, value);
    this.probationary.addToFront(node);
    this.map.set(key, { node, segment: 'prob' });
    this.evictFromProbationary();
  }

  private evictFromProbationary(): void {
    while (this.probationary.size > this.probMax) {
      const evicted = this.probationary.removeTail();
      if (evicted) this.map.delete(evicted.key);
    }
  }

  has(key: K): boolean {
    return this.map.has(key);
  }

  size(): number {
    return this.map.size;
  }
}
