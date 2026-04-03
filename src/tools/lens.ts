export class Lens<S, A> {
  constructor(
    private readonly getter: (s: S) => A,
    private readonly setter: (s: S, a: A) => S
  ) {}

  static create<S, A>(getter: (s: S) => A, setter: (s: S, a: A) => S): Lens<S, A> {
    return new Lens(getter, setter);
  }

  get(s: S): A {
    return this.getter(s);
  }

  set(s: S, a: A): S {
    return this.setter(s, a);
  }

  modify(s: S, fn: (a: A) => A): S {
    return this.setter(s, fn(this.getter(s)));
  }

  compose<B>(other: Lens<A, B>): Lens<S, B> {
    return new Lens(
      s => other.get(this.get(s)),
      (s, b) => this.set(s, other.set(this.get(s), b))
    );
  }
}
