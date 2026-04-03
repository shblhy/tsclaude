export class Result<T, E> {
  private constructor(
    private readonly value?: T,
    private readonly error?: E,
    private readonly ok = true
  ) {}

  static ok<T, E>(value: T): Result<T, E> {
    return new Result<T, E>(value, undefined, true);
  }

  static err<T, E>(error: E): Result<T, E> {
    return new Result<T, E>(undefined, error, false);
  }

  isOk(): boolean {
    return this.ok;
  }

  isErr(): boolean {
    return !this.ok;
  }

  map<U>(fn: (value: T) => U): Result<U, E> {
    return this.ok ? Result.ok(fn(this.value!)) : Result.err(this.error!);
  }

  mapErr<F>(fn: (error: E) => F): Result<T, F> {
    return this.ok ? Result.ok(this.value!) : Result.err(fn(this.error!));
  }

  unwrap(): T {
    if (!this.ok) throw new Error('Called unwrap on error result');
    return this.value!;
  }

  unwrapErr(): E {
    if (this.ok) throw new Error('Called unwrapErr on ok result');
    return this.error!;
  }

  unwrapOr(defaultValue: T): T {
    return this.ok ? this.value! : defaultValue;
  }

  match<U>(okFn: (value: T) => U, errFn: (error: E) => U): U {
    return this.ok ? okFn(this.value!) : errFn(this.error!);
  }
}
