export class Const<C, A> {
  constructor(private readonly val: C) {}

  static of<C, A = any>(value: C): Const<C, A> {
    return new Const(value);
  }

  value(): C {
    return this.val;
  }

  extract(): C {
    return this.val;
  }

  map<B>(_fn: (a: A) => B): Const<C, B> {
    return new Const(this.val);
  }

  contramap<B>(fn: (b: B) => A): Const<(b: B) => any, B> {
    const originalFn = this.val as any;
    return new Const((b: B) => originalFn(fn(b)));
  }

  append(other: Const<C, A>): Const<C, A> {
    if (Array.isArray(this.val) && Array.isArray(other.val)) {
      return new Const([...this.val, ...other.val] as any);
    }
    return this;
  }
}
