export class IO<A> {
  constructor(private readonly effect: () => A) {}

  static of<A>(value: A | (() => A)): IO<A> {
    return new IO(typeof value === 'function' ? value as () => A : () => value);
  }

  run(): A {
    return this.effect();
  }

  map<B>(fn: (a: A) => B): IO<B> {
    return new IO(() => fn(this.effect()));
  }

  flatMap<B>(fn: (a: A) => IO<B>): IO<B> {
    return new IO(() => fn(this.effect()).run());
  }
}
