/** StateT monad transformer: adds mutable state on top of any base type */
export type StateT<S, A> = { run: (s: S) => [A, S] };

export function StateT<S, A>(run: (s: S) => [A, S]): StateT<S, A> {
  return { run };
}

export function runStateT<S, A>(m: StateT<S, A>, s: S): [A, S] {
  return m.run(s);
}

export function evalStateT<S, A>(m: StateT<S, A>, s: S): A {
  return m.run(s)[0];
}

export function execStateT<S, A>(m: StateT<S, A>, s: S): S {
  return m.run(s)[1];
}

export function bindStateT<S, A, B>(
  m: StateT<S, A>,
  f: (a: A) => StateT<S, B>
): StateT<S, B> {
  return StateT((s) => {
    const [a, s1] = runStateT(m, s);
    return runStateT(f(a), s1);
  });
}

export function pureStateT<S, A>(a: A): StateT<S, A> {
  return StateT((s) => [a, s]);
}

export function mapStateT<S, A, B>(
  m: StateT<S, A>,
  f: (a: A) => B
): StateT<S, B> {
  return StateT((s) => {
    const [a, s1] = runStateT(m, s);
    return [f(a), s1];
  });
}
