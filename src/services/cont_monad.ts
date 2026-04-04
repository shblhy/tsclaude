/**
 * Continuation Monad (Cont r a): computations in continuation-passing style.
 * Enables early exit, coroutines, and delimited continuations.
 */
export interface Cont<R, A> {
  run: (k: (a: A) => R) => R;
}

export function Cont<R, A>(run: (k: (a: A) => R) => R): Cont<R, A> {
  return { run };
}

export function runCont<R, A>(c: Cont<R, A>, k: (a: A) => R): R {
  return c.run(k);
}

/** Lift a pure value into Cont */
export function pureCont<R, A>(a: A): Cont<R, A> {
  return Cont((k) => k(a));
}

/** Map over the value */
export function mapCont<R, A, B>(c: Cont<R, A>, f: (a: A) => B): Cont<R, B> {
  return Cont((k) => c.run((a) => k(f(a))));
}

/** Monadic bind: chain continuations */
export function bindCont<R, A, B>(
  c: Cont<R, A>,
  f: (a: A) => Cont<R, B>
): Cont<R, B> {
  return Cont((k) => c.run((a) => f(a).run(k)));
}

/**
 * callCC: call with current continuation.
 * The escape function, when called, aborts the rest of the computation.
 */
export function callCC<R, A>(
  f: (escape: (a: A) => Cont<R, A>) => Cont<R, A>
): Cont<R, A> {
  return Cont((k) => {
    const escape = (a: A): Cont<R, A> => Cont((_) => k(a));
    return f(escape).run(k);
  });
}

/** reset: delimit a continuation (for delimited continuations) */
export function reset<R>(c: Cont<R, R>): Cont<R, R> {
  return Cont((k) => k(c.run((x) => x)));
}

/** shift: capture the delimited continuation */
export function shift<R, A>(
  f: (k: (a: A) => R) => Cont<R, R>
): Cont<R, A> {
  return Cont((k) => f(k).run((x) => x));
}
