export class Arrow<A> {
  constructor(
    private readonly arrFn: <B, C>(fn: (b: B) => C) => A,
    private readonly composeFn: (f: A, g: A) => A,
    private readonly firstFn: <B, C>(f: A) => A,
    private readonly secondFn: <B, C>(f: A) => A
  ) {}

  static function<B, C>(): Arrow<(b: B) => C> {
    return new Arrow(
      (fn) => fn,
      (f, g) => (x) => g(f(x)),
      (f) => ([b, d]) => [f(b), d],
      (f) => ([d, b]) => [d, f(b)]
    );
  }

  arr<B, C>(fn: (b: B) => C): A {
    return this.arrFn(fn);
  }

  compose(f: A, g: A): A {
    return this.composeFn(f, g);
  }

  first<B, C>(f: A): A {
    return this.firstFn(f);
  }

  second<B, C>(f: A): A {
    return this.secondFn(f);
  }
}
