export class Category<C> {
  constructor(
    private readonly idFn: () => C,
    private readonly composeFn: (f: C, g: C) => C
  ) {}

  static function<A>(): Category<(a: A) => A> {
    return new Category(
      () => (x) => x,
      (f, g) => (x) => g(f(x))
    );
  }

  id(): C {
    return this.idFn();
  }

  compose(f: C, g: C): C {
    return this.composeFn(f, g);
  }
}
