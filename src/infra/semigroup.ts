export class Semigroup<T> {
  constructor(private readonly combineOp: (a: T, b: T) => T) {}

  static create<T>(combine: (a: T, b: T) => T): Semigroup<T> {
    return new Semigroup(combine);
  }

  static string(): Semigroup<string> {
    return new Semigroup((a, b) => a + b);
  }

  static sum(): Semigroup<number> {
    return new Semigroup((a, b) => a + b);
  }

  static product(): Semigroup<number> {
    return new Semigroup((a, b) => a * b);
  }

  static array<T>(): Semigroup<T[]> {
    return new Semigroup((a, b) => [...a, ...b]);
  }

  concat(a: T, b: T): T {
    return this.combineOp(a, b);
  }
}
