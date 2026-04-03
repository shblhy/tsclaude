type Either<L, R> = { tag: 'left'; value: L } | { tag: 'right'; value: R };

export class Bifunctor<F> {
  constructor(
    private readonly bimapFn: <A, B, C, D>(
      fab: F,
      f: (a: A) => C,
      g: (b: B) => D
    ) => F
  ) {}

  static either<L, R>(): Bifunctor<Either<L, R>> {
    return new Bifunctor((either, f, g) => {
      if (either.tag === 'left') {
        return { tag: 'left', value: f(either.value) };
      }
      return { tag: 'right', value: g(either.value) };
    });
  }

  bimap<A, B, C, D>(fab: F, f: (a: A) => C, g: (b: B) => D): F {
    return this.bimapFn(fab, f, g);
  }

  mapLeft<A, B, C>(fab: F, f: (a: A) => C): F {
    return this.bimapFn(fab, f, (b: B) => b);
  }

  mapRight<A, B, D>(fab: F, g: (b: B) => D): F {
    return this.bimapFn(fab, (a: A) => a, g);
  }
}
