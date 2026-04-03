export class Alternative<F> {
  constructor(
    private readonly emptyFn: () => F,
    private readonly altFn: (a: F, b: F) => F
  ) {}

  static array<A>(): Alternative<A[]> {
    return new Alternative(
      () => [],
      (a, b) => [...a, ...b]
    );
  }

  empty(): F {
    return this.emptyFn();
  }

  alt(a: F, b: F): F {
    return this.altFn(a, b);
  }

  some(values: F[]): F {
    return values.reduce((acc, val) => this.alt(acc, val), this.empty());
  }

  many(value: F, times: number): F {
    let result = this.empty();
    for (let i = 0; i < times; i++) {
      result = this.alt(result, value);
    }
    return result;
  }
}
