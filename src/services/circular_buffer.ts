export class CircularBuffer<T> {
  private buffer: (T | undefined)[];
  private head = 0;
  private tail = 0;
  private _size = 0;
  private _capacity: number;

  constructor(capacity: number) {
    this._capacity = capacity;
    this.buffer = new Array(capacity);
  }

  enqueue(item: T): void {
    if (this._size === this._capacity) {
      this.head = (this.head + 1) % this._capacity;
      this._size--;
    }
    this.buffer[this.tail] = item;
    this.tail = (this.tail + 1) % this._capacity;
    this._size++;
  }

  dequeue(): T | undefined {
    if (this._size === 0) return undefined;
    const item = this.buffer[this.head];
    this.head = (this.head + 1) % this._capacity;
    this._size--;
    return item;
  }

  get size(): number { return this._size; }
  get capacity(): number { return this._capacity; }
}
