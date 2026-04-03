type Functor<A> = { map: <B>(fn: (a: A) => B) => Functor<B> };

export class Free<F extends Functor<any>, A> {
  private constructor(
    private readonly value?: A,
    private readonly functor?: F,
    private readonly isPure = true
  ) {}

  static pure<F extends Functor<any>, A>(value: A): Free<F, A> {
    return new Free<F, A>(value, undefined, true);
  }

  static liftF<F extends Functor<any>, A>(functor: F): Free<F, A> {
    return new Free<F, A>(undefined, functor, false);
  }

  map<B>(fn: (a: A) => B): Free<F, B> {
    if (this.isPure) {
      return Free.pure(fn(this.value!));
    }
    return Free.liftF(this.functor!.map(fn));
  }

  flatMap<B>(fn: (a: A) => Free<F, B>): Free<F, B> {
    if (this.isPure) {
      return fn(this.value!);
    }
    return Free.liftF(this.functor!.map((a: A) => fn(a)));
  }

  fold<R>(pure: (a: A) => R, impure: (f: F) => R): R {
    return this.isPure ? pure(this.value!) : impure(this.functor!);
  }
}
