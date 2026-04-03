export class Applicative<T> {
  constructor(private readonly val: T) {}

  static of<T>(value: T): Applicative<T> {
    return new Applicative(value);
  }

  value(): T {
    return this.val;
  }

  map<U>(fn: (value: T) => U): Applicative<U> {
    return new Applicative(fn(this.val));
  }

  ap<U>(fn: Applicative<(arg: T) => U>): Applicative<U> {
    return Applicative.of(fn.val(this.val));
  }

  static lift2<A, B, C>(
    fn: (a: A, b: B) => C,
    appA: Applicative<A>,
    appB: Applicative<B>
  ): Applicative<C> {
    return Applicative.of(fn(appA.val, appB.val));
  }

  static sequence<T>(apps: Applicative<T>[]): Applicative<T[]> {
    return Applicative.of(apps.map(app => app.val));
  }
}
