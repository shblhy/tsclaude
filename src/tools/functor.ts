export class Functor<T> {
  constructor(private readonly val: T) {}

  static of<T>(value: T): Functor<T> {
    return new Functor(value);
  }

  value(): T {
    return this.val;
  }

  map<U>(fn: (value: T) => U): Functor<U> {
    return new Functor(fn(this.val));
  }

  contramap<U>(fn: (arg: U) => T): Functor<(arg: U) => any> {
    const originalFn = this.val as any;
    return new Functor((arg: U) => originalFn(fn(arg)));
  }
}
