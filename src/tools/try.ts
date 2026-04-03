import { Option } from './option.js';

export class Try<T> {
  private constructor(
    private readonly value?: T,
    private readonly error?: Error
  ) {}

  static of<T>(fn: () => T): Try<T> {
    try {
      return new Try(fn());
    } catch (e) {
      return new Try(undefined, e as Error);
    }
  }

  isSuccess(): boolean {
    return this.error === undefined;
  }

  isFailure(): boolean {
    return this.error !== undefined;
  }

  get(): T {
    if (this.isFailure()) throw this.error;
    return this.value!;
  }

  getOrElse(defaultValue: T): T {
    return this.isSuccess() ? this.value! : defaultValue;
  }

  map<U>(fn: (value: T) => U): Try<U> {
    return this.isSuccess() ? Try.of(() => fn(this.value!)) : new Try(undefined, this.error);
  }

  flatMap<U>(fn: (value: T) => Try<U>): Try<U> {
    return this.isSuccess() ? fn(this.value!) : new Try(undefined, this.error);
  }

  recover(fn: () => T): Try<T> {
    return this.isSuccess() ? this : Try.of(fn);
  }

  toOption(): Option<T> {
    return this.isSuccess() ? Option.some(this.value!) : Option.none();
  }
}
