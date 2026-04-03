export class Profunctor<A, B> {
  constructor(private readonly fn: (a: A) => B) {}

  static of<A, B>(fn: (a: A) => B): Profunctor<A, B> {
    return new Profunctor(fn);
  }

  run(a: A): B {
    return this.fn(a);
  }

  dimap<C, D>(f: (c: C) => A, g: (b: B) => D): Profunctor<C, D> {
    return new Profunctor((c: C) => g(this.fn(f(c))));
  }

  lmap<C>(f: (c: C) => A): Profunctor<C, B> {
    return new Profunctor((c: C) => this.fn(f(c)));
  }

  rmap<D>(g: (b: B) => D): Profunctor<A, D> {
    return new Profunctor((a: A) => g(this.fn(a)));
  }

  compose<C>(other: Profunctor<B, C>): Profunctor<A, C> {
    return new Profunctor((a: A) => other.fn(this.fn(a)));
  }
}
