export class Profunctor<P> {
  constructor(
    private readonly dimapFn: <A, B, C, D>(
      pab: P,
      f: (c: C) => A,
      g: (b: B) => D
    ) => P
  ) {}

  static function<A, B>(): Profunctor<(a: A) => B> {
    return new Profunctor((fn, f, g) => (c) => g(fn(f(c))));
  }

  dimap<A, B, C, D>(pab: P, f: (c: C) => A, g: (b: B) => D): P {
    return this.dimapFn(pab, f, g);
  }

  lmap<A, B, C>(pab: P, f: (c: C) => A): P {
    return this.dimapFn(pab, f, (b: B) => b);
  }

  rmap<A, B, D>(pab: P, g: (b: B) => D): P {
    return this.dimapFn(pab, (a: A) => a, g);
  }
}
