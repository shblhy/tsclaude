/**
 * Optics: functional data accessors.
 * - Lens: focus on exactly one part
 * - Prism: focus on one of several variants
 * - Traversal: focus on zero or more parts
 */

// ─── Lens ───────────────────────────────────────────────────────────────────

export interface Lens<S, A> {
  get: (s: S) => A;
  put: (s: S, a: A) => S;
}

export function makeLens<S, A>(
  get: (s: S) => A,
  put: (s: S, a: A) => S
): Lens<S, A> {
  return { get, put };
}

export function view<S, A>(lens: Lens<S, A>, s: S): A {
  return lens.get(s);
}

export function set<S, A>(lens: Lens<S, A>, s: S, a: A): S {
  return lens.put(s, a);
}

export function over<S, A>(lens: Lens<S, A>, s: S, f: (a: A) => A): S {
  return lens.put(s, f(lens.get(s)));
}

export function composeLens<S, A, B>(
  outer: Lens<S, A>,
  inner: Lens<A, B>
): Lens<S, B> {
  return {
    get: (s) => inner.get(outer.get(s)),
    put: (s, b) => outer.put(s, inner.put(outer.get(s), b)),
  };
}

// ─── Prism ──────────────────────────────────────────────────────────────────

export interface Prism<S, A> {
  match: (s: S) => s is S & any;
  build: (a: A) => S;
  extract: (s: S) => A;
}

export function makePrism<S, A>(
  match: (s: S) => boolean,
  build: (a: A) => S,
  extract: (s: S) => A
): Prism<S, A> {
  return { match: match as any, build, extract };
}

export function preview<S, A>(prism: Prism<S, A>, s: S): A | null {
  return prism.match(s) ? prism.extract(s) : null;
}

export function review<S, A>(prism: Prism<S, A>, a: A): S {
  return prism.build(a);
}

// ─── Traversal ──────────────────────────────────────────────────────────────

export interface Traversal<S, A> {
  getAll: (s: S) => A[];
  modifyAll: (s: S, f: (a: A) => A) => S;
}

export function makeTraversal<S, A>(
  getAll: (s: S) => A[],
  modifyAll: (s: S, f: (a: A) => A) => S
): Traversal<S, A> {
  return { getAll, modifyAll };
}

export function toList<S, A>(t: Traversal<S, A>, s: S): A[] {
  return t.getAll(s);
}

export function traverseSet<S, A>(t: Traversal<S, A>, s: S, f: (a: A) => A): S {
  return t.modifyAll(s, f);
}
