export class Stream<T> {
  constructor(private items: T[]) {}

  static of<T>(items: T[]): Stream<T> {
    return new Stream(items);
  }

  map<U>(fn: (item: T) => U): Stream<U> {
    return new Stream(this.items.map(fn));
  }

  filter(fn: (item: T) => boolean): Stream<T> {
    return new Stream(this.items.filter(fn));
  }

  reduce<U>(fn: (acc: U, item: T) => U, initial: U): U {
    return this.items.reduce(fn, initial);
  }

  take(n: number): Stream<T> {
    return new Stream(this.items.slice(0, n));
  }

  skip(n: number): Stream<T> {
    return new Stream(this.items.slice(n));
  }

  forEach(fn: (item: T) => void): void {
    this.items.forEach(fn);
  }

  toArray(): T[] {
    return [...this.items];
  }
}
