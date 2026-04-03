/**
 * 第5层：基础设施层 - 文件读取 LRU 缓存
 *
 * 对应 Claude Code 的 fileReadCache.ts
 * 避免在同一会话中重复读取相同文件，节省 I/O 开销
 */

interface CacheEntry {
  content: string;
  /** 在 LRU 双链表中的前后指针 */
  prev: string | null;
  next: string | null;
}

export class FileReadCache {
  private readonly _capacity: number;
  private readonly _map: Map<string, CacheEntry> = new Map();
  /** 双链表头（最近使用） */
  private _head: string | null = null;
  /** 双链表尾（最久未使用） */
  private _tail: string | null = null;

  constructor(capacity = 100) {
    this._capacity = capacity;
  }

  capacity(): number {
    return this._capacity;
  }

  get(path: string): string | null {
    const entry = this._map.get(path);
    if (!entry) return null;
    // 访问后移到链表头
    this._moveToHead(path, entry);
    return entry.content;
  }

  set(path: string, content: string): void {
    const existing = this._map.get(path);
    if (existing) {
      existing.content = content;
      this._moveToHead(path, existing);
      return;
    }
    // 超容量则驱逐尾部
    if (this._map.size >= this._capacity && this._tail !== null) {
      this._evict(this._tail);
    }
    const entry: CacheEntry = { content, prev: null, next: this._head };
    this._map.set(path, entry);
    if (this._head !== null) {
      const headEntry = this._map.get(this._head)!;
      headEntry.prev = path;
    }
    this._head = path;
    if (this._tail === null) this._tail = path;
  }

  invalidate(path: string): void {
    const entry = this._map.get(path);
    if (!entry) return;
    this._removeFromList(path, entry);
    this._map.delete(path);
  }

  clear(): void {
    this._map.clear();
    this._head = null;
    this._tail = null;
  }

  size(): number {
    return this._map.size;
  }

  has(path: string): boolean {
    return this._map.has(path);
  }

  private _moveToHead(path: string, entry: CacheEntry): void {
    if (this._head === path) return;
    this._removeFromList(path, entry);
    entry.prev = null;
    entry.next = this._head;
    if (this._head !== null) {
      const headEntry = this._map.get(this._head)!;
      headEntry.prev = path;
    }
    this._head = path;
    if (this._tail === null) this._tail = path;
  }

  private _removeFromList(path: string, entry: CacheEntry): void {
    if (entry.prev !== null) {
      const prevEntry = this._map.get(entry.prev)!;
      prevEntry.next = entry.next;
    } else {
      this._head = entry.next;
    }
    if (entry.next !== null) {
      const nextEntry = this._map.get(entry.next)!;
      nextEntry.prev = entry.prev;
    } else {
      this._tail = entry.prev;
    }
    entry.prev = null;
    entry.next = null;
  }

  private _evict(path: string): void {
    const entry = this._map.get(path)!;
    this._removeFromList(path, entry);
    this._map.delete(path);
  }
}
