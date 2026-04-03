export class Comonad<A> {
  constructor(private readonly val: A) {}

  static of<A>(value: A): Comonad<A> {
    return new Comonad(value);
  }

  extract(): A {
    return this.val;
  }

  extend<B>(fn: (c: Comonad<A>) => B): Comonad<B> {
    return new Comonad(fn(this));
  }

  map<B>(fn: (a: A) => B): Comonad<B> {
    return new Comonad(fn(this.val));
  }

  duplicate(): Comonad<Comonad<A>> {
    return new Comonad(this);
  }
}
