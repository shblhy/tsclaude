/**
 * Result - 类 Rust 的 Ok/Err 结果类型
 *
 * 用于函数式错误处理，避免 try/catch 的嵌套。
 */

export interface Result<T, E> {
  isOk(): boolean;
  isErr(): boolean;
  unwrap(): T;
  unwrapOr(defaultValue: T): T;
  map<U>(fn: (value: T) => U): Result<U, E>;
  flatMap<U>(fn: (value: T) => Result<U, E>): Result<U, E>;
}

class Ok<T, E> implements Result<T, E> {
  constructor(private readonly value: T) {}
  isOk(): boolean { return true; }
  isErr(): boolean { return false; }
  unwrap(): T { return this.value; }
  unwrapOr(_: T): T { return this.value; }
  map<U>(fn: (value: T) => U): Result<U, E> { return new Ok(fn(this.value)); }
  flatMap<U>(fn: (value: T) => Result<U, E>): Result<U, E> { return fn(this.value); }
}

class Err<T, E> implements Result<T, E> {
  constructor(private readonly error: E) {}
  isOk(): boolean { return false; }
  isErr(): boolean { return true; }
  unwrap(): T { throw new Error(String(this.error)); }
  unwrapOr(defaultValue: T): T { return defaultValue; }
  map<U>(_fn: (value: T) => U): Result<U, E> { return new Err(this.error); }
  flatMap<U>(_fn: (value: T) => Result<U, E>): Result<U, E> { return new Err(this.error); }
}

export function ok<T, E = never>(value: T): Result<T, E> {
  return new Ok(value);
}

export function err<E, T = never>(error: E): Result<T, E> {
  return new Err(error);
}
