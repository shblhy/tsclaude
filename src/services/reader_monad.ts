/** Reader Monad: computations that read from a shared environment R */
export interface Reader<R, A> {
  run: (env: R) => A;
}

export function Reader<R, A>(run: (env: R) => A): Reader<R, A> {
  return { run };
}

export function runReader<R, A>(r: Reader<R, A>, env: R): A {
  return r.run(env);
}

/** Retrieve the whole environment */
export function ask<R>(): Reader<R, R> {
  return Reader((env) => env);
}

/** Project a value from the environment */
export function asks<R, A>(f: (env: R) => A): Reader<R, A> {
  return Reader(f);
}

/** Return a constant value, ignoring the environment */
export function pureReader<R, A>(a: A): Reader<R, A> {
  return Reader(() => a);
}

/** Map over the result value */
export function mapReader<R, A, B>(
  r: Reader<R, A>,
  f: (a: A) => B
): Reader<R, B> {
  return Reader((env) => f(r.run(env)));
}

/** Chain (>>=) computations */
export function bindReader<R, A, B>(
  r: Reader<R, A>,
  f: (a: A) => Reader<R, B>
): Reader<R, B> {
  return Reader((env) => f(r.run(env)).run(env));
}

/** Run with a modified environment */
export function local<R, A>(
  r: Reader<R, A>,
  f: (env: R) => R
): Reader<R, A> {
  return Reader((env) => r.run(f(env)));
}
