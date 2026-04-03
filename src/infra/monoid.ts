import { Semigroup } from './semigroup.js';

export class Monoid<T> extends Semigroup<T> {
  constructor(
    combine: (a: T, b: T) => T,
    private readonly identity: T
  ) {
    super(combine);
  }

  static create<T>(combine: (a: T, b: T) => T, identity: T): Monoid<T> {
    return new Monoid(combine, identity);
  }

  static string(): Monoid<string> {
    return new Monoid((a, b) => a + b, '');
  }

  static sum(): Monoid<number> {
    return new Monoid((a, b) => a + b, 0);
  }

  static product(): Monoid<number> {
    return new Monoid((a, b) => a * b, 1);
  }

  static array<T>(): Monoid<T[]> {
    return new Monoid((a, b) => [...a, ...b], []);
  }

  empty(): T {
    return this.identity;
  }

  concatAll(values: T[]): T {
    return values.reduce((acc, val) => this.concat(acc, val), this.identity);
  }
}
