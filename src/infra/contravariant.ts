export class Contravariant<F> {
  constructor(
    private readonly contramapFn: <A, B>(fa: F, fn: (b: B) => A) => F
  ) {}

  static predicate<A>(): Contravariant<(a: A) => boolean> {
    return new Contravariant((predicate, fn) => (b) => predicate(fn(b)));
  }

  static comparator<A>(): Contravariant<(a: A, b: A) => number> {
    return new Contravariant((comparator, fn) => (b1, b2) => comparator(fn(b1), fn(b2)));
  }

  contramap<A, B>(fa: F, fn: (b: B) => A): F {
    return this.contramapFn(fa, fn);
  }
}
