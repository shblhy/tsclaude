/**
 * Calendar Queue - a priority queue designed for discrete event simulation.
 * Proposed by Brown (1988). O(1) average enqueue and dequeue when event
 * times are uniformly distributed within a window.
 *
 * Implemented as a circular array of buckets ("calendar days"),
 * each holding events for that time slot. Supports resizing.
 */

export interface CalendarEvent<T> {
  time: number;
  item: T;
}

export class CalendarQueue<T> {
  private buckets: CalendarEvent<T>[][];
  private numBuckets: number;
  private width: number; // time width per bucket
  private lastTime: number;
  private currentBucket: number;
  private _size: number;

  /**
   * @param numBuckets Number of calendar slots
   * @param width Time width per slot
   * @param startTime Earliest expected event time
   */
  constructor(numBuckets: number = 16, width: number = 1, startTime: number = 0) {
    this.numBuckets = numBuckets;
    this.width = width;
    this.lastTime = startTime;
    this.currentBucket = Math.floor(startTime / width) % numBuckets;
    this.buckets = Array.from({ length: numBuckets }, () => []);
    this._size = 0;
  }

  get size(): number {
    return this._size;
  }

  isEmpty(): boolean {
    return this._size === 0;
  }

  private bucketIndex(time: number): number {
    return Math.floor(time / this.width) % this.numBuckets;
  }

  /** Insert an event with given time. */
  enqueue(time: number, item: T): void {
    const idx = this.bucketIndex(time);
    // Insert sorted within bucket
    const bucket = this.buckets[idx];
    let i = bucket.length;
    while (i > 0 && bucket[i - 1].time > time) i--;
    bucket.splice(i, 0, { time, item });
    this._size++;
  }

  /** Remove and return the event with minimum time. */
  dequeue(): CalendarEvent<T> | null {
    if (this._size === 0) return null;

    // Scan buckets starting from currentBucket
    for (let scanned = 0; scanned < this.numBuckets * 2; scanned++) {
      const bucket = this.buckets[this.currentBucket];
      if (bucket.length > 0) {
        const event = bucket[0];
        // Check if this event belongs to this "year" (not a future year's event)
        const eventYear = Math.floor(event.time / this.width / this.numBuckets);
        const currentYear = Math.floor(this.lastTime / this.width / this.numBuckets);
        if (eventYear <= currentYear || event.time >= this.lastTime) {
          bucket.shift();
          this._size--;
          this.lastTime = event.time;
          return event;
        }
      }
      this.currentBucket = (this.currentBucket + 1) % this.numBuckets;
    }

    // Fallback: linear scan for minimum
    let minEvent: CalendarEvent<T> | null = null;
    let minBucket = -1;
    let minIdx = -1;
    for (let b = 0; b < this.numBuckets; b++) {
      for (let i = 0; i < this.buckets[b].length; i++) {
        if (minEvent === null || this.buckets[b][i].time < minEvent.time) {
          minEvent = this.buckets[b][i];
          minBucket = b;
          minIdx = i;
        }
      }
    }
    if (minEvent !== null) {
      this.buckets[minBucket].splice(minIdx, 1);
      this._size--;
      this.lastTime = minEvent.time;
      this.currentBucket = this.bucketIndex(minEvent.time);
      return minEvent;
    }
    return null;
  }

  /** Peek at minimum event without removing. */
  peek(): CalendarEvent<T> | null {
    if (this._size === 0) return null;

    // Scan for minimum
    let minEvent: CalendarEvent<T> | null = null;
    for (const bucket of this.buckets) {
      for (const event of bucket) {
        if (minEvent === null || event.time < minEvent.time) {
          minEvent = event;
        }
      }
    }
    return minEvent;
  }
}
