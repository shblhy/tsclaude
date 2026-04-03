export class Traversable<T> {
  constructor(
    private readonly traverseFn: <A, B>(
      ta: T,
      fn: (a: A) => B,
      combine: (results: B[]) => B
    ) => B
  ) {}

  static array<A>(): Traversable<A[]> {
    return new Traversable((arr, fn, combine) => {
      const results = arr.map(fn);
      return combine(results);
    });
  }

  traverse<A, B>(ta: T, fn: (a: A) => B, combine: (results: B[]) => B): B {
    return this.traverseFn(ta, fn, combine);
  }

  sequence<A>(ta: T, combine: (results: A[]) => A): A {
    return this.traverseFn(ta, (a: A) => a, combine);
  }
}
