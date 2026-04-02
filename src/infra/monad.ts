export class Monad<T> {
  constructor(private readonly val: T) {}

  static of<T>(value: T): Monad<T> {
    return new Monad(value);
  }

  value(): T {
    return this.val;
  }

  map<U>(fn: (value: T) => U): Monad<U> {
    return new Monad(fn(this.val));
  }

  flatMap<U>(fn: (value: T) => Monad<U>): Monad<U> {
    return fn(this.val);
  }

  ap<U>(fn: Monad<(arg: T) => U>): Monad<U> {
    return Monad.of(fn.val(this.val));
  }

  join<U>(this: Monad<Monad<U>>): Monad<U> {
    return this.val;
  }
}
