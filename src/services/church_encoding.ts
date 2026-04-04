/**
 * Church Encoding: represent data as lambda functions.
 * Natural numbers, booleans, and operations purely via λ-calculus.
 */

// ─── Church Numerals ─────────────────────────────────────────────────────────
// n = λf.λx. f(f(...f(x)...))  (n applications of f)
export type ChurchNumeral = <T>(f: (x: T) => T) => (x: T) => T;

export const zero: ChurchNumeral = (_f) => (x) => x;
export const one: ChurchNumeral = (f) => (x) => f(x);
export const two: ChurchNumeral = (f) => (x) => f(f(x));
export const three: ChurchNumeral = (f) => (x) => f(f(f(x)));

/** Convert Church numeral to JS number */
export function toNumber(n: ChurchNumeral): number {
  return n((x: number) => x + 1)(0);
}

/** Convert JS number to Church numeral */
export function fromNumber(n: number): ChurchNumeral {
  return (f) => (x) => {
    let result = x;
    for (let i = 0; i < n; i++) result = f(result);
    return result;
  };
}

/** Successor: succ n = λf.λx. f (n f x) */
export const succ: (n: ChurchNumeral) => ChurchNumeral =
  (n) => (f) => (x) => f(n(f)(x));

/** Addition: add m n = λf.λx. m f (n f x) */
export const add: (m: ChurchNumeral) => (n: ChurchNumeral) => ChurchNumeral =
  (m) => (n) => (f) => (x) => m(f)(n(f)(x));

/** Multiplication: mul m n = λf. m (n f) */
export const mul: (m: ChurchNumeral) => (n: ChurchNumeral) => ChurchNumeral =
  (m) => (n) => (f) => m(n(f));

/** Exponentiation: exp m n = n m */
export const exp: (m: ChurchNumeral) => (n: ChurchNumeral) => ChurchNumeral =
  (m) => (n) => (n as any)(m);

/** Predecessor (via pair encoding) */
export function pred(n: ChurchNumeral): ChurchNumeral {
  type Pair = [ChurchNumeral, ChurchNumeral];
  const pair = (a: ChurchNumeral) => (b: ChurchNumeral): Pair => [a, b];
  const fst = (p: Pair) => p[0];
  const snd = (p: Pair) => p[1];
  const step = (p: Pair): Pair => pair(snd(p))(succ(snd(p)));
  const init: Pair = [zero, zero];
  // Apply step n times then take fst
  const result = n(step)(init);
  return fst(result);
}

// ─── Church Booleans ─────────────────────────────────────────────────────────
// true = λt.λf. t,  false = λt.λf. f
export type ChurchBool = <T>(t: T) => (f: T) => T;

export const churchTrue: ChurchBool = (t) => (_f) => t;
export const churchFalse: ChurchBool = (_t) => (f) => f;

export function toBool(b: ChurchBool): boolean {
  return b(true)(false);
}

export const isZero: (n: ChurchNumeral) => ChurchBool =
  (n) => n((_: ChurchBool) => churchFalse)(churchTrue);

export const churchAnd: (a: ChurchBool) => (b: ChurchBool) => ChurchBool =
  (a) => (b) => a(b)(churchFalse);

export const churchOr: (a: ChurchBool) => (b: ChurchBool) => ChurchBool =
  (a) => (b) => a(churchTrue)(b);

export const churchNot: (a: ChurchBool) => ChurchBool =
  (a) => a(churchFalse)(churchTrue);

export function churchIf<T>(cond: ChurchBool): (t: T) => (f: T) => T {
  return (t) => (f) => cond(t)(f);
}
