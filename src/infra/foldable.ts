export class Foldable<F> {
  constructor(
    private readonly foldLeftFn: <A, B>(fa: F, initial: B, fn: (acc: B, a: A) => B) => B,
    private readonly foldRightFn: <A, B>(fa: F, initial: B, fn: (a: A, acc: B) => B) => B
  ) {}

  static array<A>(): Foldable<A[]> {
    return new Foldable(
      (arr, initial, fn) => arr.reduce(fn, initial),
      (arr, initial, fn) => arr.reduceRight((acc, a) => fn(a, acc), initial)
    );
  }

  foldLeft<A, B>(fa: F, initial: B, fn: (acc: B, a: A) => B): B {
    return this.foldLeftFn(fa, initial, fn);
  }

  foldRight<A, B>(fa: F, initial: B, fn: (a: A, acc: B) => B): B {
    return this.foldRightFn(fa, initial, fn);
  }

  foldMap<A, B>(fa: F, fn: (a: A) => B, combine: (a: B, b: B) => B, identity: B): B {
    return this.foldLeft<A, B>(fa, identity, (acc, a) => combine(acc, fn(a)));
  }

  length<A>(fa: F): number {
    return this.foldLeft<A, number>(fa, 0, acc => acc + 1);
  }

  toArray<A>(fa: F): A[] {
    return this.foldLeft<A, A[]>(fa, [], (acc, a) => [...acc, a]);
  }
}
