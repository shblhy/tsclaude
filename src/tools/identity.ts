export class Identity<A> {
  constructor(private readonly val: A) {}

  static of<A>(value: A): Identity<A> {
    return new Identity(value);
  }

  value(): A {
    return this.val;
  }

  extract(): A {
    return this.val;
  }

  map<B>(fn: (a: A) => B): Identity<B> {
    return new Identity(fn(this.val));
  }

  flatMap<B>(fn: (a: A) => Identity<B>): Identity<B> {
    return fn(this.val);
  }

  ap<B>(fn: Identity<(a: A) => B>): Identity<B> {
    return Identity.of(fn.val(this.val));
  }
}
