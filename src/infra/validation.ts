export class Validation<E, A> {
  private constructor(
    private readonly value?: A,
    private readonly errors?: E[],
    private readonly success = true
  ) {}

  static success<E, A>(value: A): Validation<E, A> {
    return new Validation(value, undefined, true);
  }

  static failure<E, A>(errors: E[]): Validation<E, A> {
    return new Validation(undefined, errors, false);
  }

  isSuccess(): boolean {
    return this.success;
  }

  isFailure(): boolean {
    return !this.success;
  }

  map<B>(fn: (a: A) => B): Validation<E, B> {
    return this.success ? Validation.success(fn(this.value!)) : Validation.failure(this.errors!);
  }

  ap<B>(fn: Validation<E, (a: A) => B>): Validation<E, B> {
    if (this.success && fn.isSuccess()) {
      return Validation.success(fn.value!(this.value!));
    }
    const errors = [...(fn.errors || []), ...(this.errors || [])];
    return Validation.failure(errors);
  }

  getOrElse(defaultValue: A): A {
    return this.success ? this.value! : defaultValue;
  }

  getErrors(): E[] {
    return this.errors || [];
  }

  fold<R>(onFailure: (errors: E[]) => R, onSuccess: (value: A) => R): R {
    return this.success ? onSuccess(this.value!) : onFailure(this.errors!);
  }
}
