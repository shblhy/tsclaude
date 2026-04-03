export class Reader<R, A> {
  constructor(private readonly runReader: (r: R) => A) {}

  static of<R, A>(value: A): Reader<R, A> {
    return new Reader(() => value);
  }

  static ask<R>(): Reader<R, R> {
    return new Reader(r => r);
  }

  run(r: R): A {
    return this.runReader(r);
  }

  map<B>(fn: (a: A) => B): Reader<R, B> {
    return new Reader(r => fn(this.runReader(r)));
  }

  flatMap<B>(fn: (a: A) => Reader<R, B>): Reader<R, B> {
    return new Reader(r => fn(this.runReader(r)).runReader(r));
  }

  local<R2>(fn: (r2: R2) => R): Reader<R2, A> {
    return new Reader(r2 => this.runReader(fn(r2)));
  }
}
