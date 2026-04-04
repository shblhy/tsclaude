/** Free Monad: turn any Functor into a Monad for free */
export type Free<F, A> =
  | { tag: "Pure"; value: A }
  | { tag: "Impure"; fa: F; cont: (fa: F) => Free<F, A> };

export function Pure<F, A>(value: A): Free<F, A> {
  return { tag: "Pure", value };
}

export function Impure<F, A>(
  fa: F,
  cont: (fa: F) => Free<F, A>
): Free<F, A> {
  return { tag: "Impure", fa, cont };
}

/** Lift a single functor value into Free */
export function liftF<F extends { next: any }, A = void>(
  fa: F
): Free<F, A> {
  return { tag: "Impure", fa, cont: (x: F) => Pure((x as any).next) };
}

/** Map over the result value */
export function mapFree<F, A, B>(
  m: Free<F, A>,
  f: (a: A) => B
): Free<F, B> {
  if (m.tag === "Pure") return Pure(f(m.value));
  return Impure(m.fa, (fa: F) => mapFree(m.cont(fa), f));
}

/** Monadic bind */
export function bindFree<F, A, B>(
  m: Free<F, A>,
  f: (a: A) => Free<F, B>
): Free<F, B> {
  if (m.tag === "Pure") return f(m.value);
  return Impure(m.fa, (fa: F) => bindFree(m.cont(fa), f));
}

/** Fold/interpret a Free program using natural transformation */
export function foldFree<F, A>(
  pure: (a: A) => A,
  nat: (fa: F) => A,
  m: Free<F, A>
): A {
  if (m.tag === "Pure") return pure(m.value);
  const next = nat(m.fa);
  return foldFree(pure, nat, m.cont(m.fa));
}
