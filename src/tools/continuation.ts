type Cont<R, A> = (k: (a: A) => R) => R;

export class Continuation<R, A> {
  constructor(private readonly cont: Cont<R, A>) {}

  static of<R, A>(value: A): Continuation<R, A> {
    return new Continuation(k => k(value));
  }

  run(k: (a: A) => R): R {
    return this.cont(k);
  }

  map<B>(fn: (a: A) => B): Continuation<R, B> {
    return new Continuation(k => this.cont(a => k(fn(a))));
  }

  flatMap<B>(fn: (a: A) => Continuation<R, B>): Continuation<R, B> {
    return new Continuation(k => this.cont(a => fn(a).run(k)));
  }

  static callCC<R, A>(fn: (exit: (a: A) => Continuation<R, A>) => Continuation<R, A>): Continuation<R, A> {
    return new Continuation(k => {
      const exit = (a: A) => new Continuation<R, A>(() => k(a));
      return fn(exit).run(k);
    });
  }
}
