/**
 * 第1层：基础设施层 - Result
 *
 * 核心职责：
 * - Rust 风格的 Result<T, E> 类型
 * - ok/err/map/mapErr/unwrap/unwrapOr
 */

export class Result<T, E> {
  private constructor(
    private readonly value: T | E,
    private readonly success: boolean,
  ) {}

  static ok<T, E>(value: T): Result<T, E> {
    return new Result<T, E>(value, true);
  }

  static err<T, E>(error: E): Result<T, E> {
    return new Result<T, E>(error, false);
  }

  isOk(): boolean {
    return this.success;
  }

  isErr(): boolean {
    return !this.success;
  }

  unwrap(): T {
    if (!this.success) {
      throw new Error(`Called unwrap on an Err value: ${this.value}`);
    }
    return this.value as T;
  }

  unwrapErr(): E {
    if (this.success) {
      throw new Error(`Called unwrapErr on an Ok value: ${this.value}`);
    }
    return this.value as E;
  }

  unwrapOr(defaultValue: T): T {
    return this.success ? (this.value as T) : defaultValue;
  }

  map<U>(fn: (value: T) => U): Result<U, E> {
    if (this.success) {
      return Result.ok(fn(this.value as T));
    }
    return Result.err(this.value as E);
  }

  mapErr<F>(fn: (error: E) => F): Result<T, F> {
    if (!this.success) {
      return Result.err(fn(this.value as E));
    }
    return Result.ok(this.value as T);
  }
}

export function ok<T, E = never>(value: T): Result<T, E> {
  return Result.ok(value);
}

export function err<E, T = never>(error: E): Result<T, E> {
  return Result.err(error);
}
