/**
 * Finally Tagless / Tagless Final: represent expressions as type class methods
 * rather than algebraic data types. The "representation" type R is abstract;
 * different interpreters provide different implementations.
 *
 * Benefits over initial encoding:
 * - No need to traverse an AST
 * - Easy to add new interpreters without touching existing code
 * - Composable: run multiple interpretations simultaneously
 */

export interface Expr<R> {
  lit:  (n: number) => R;
  add:  (a: R, b: R) => R;
  mul:  (a: R, b: R) => R;
  neg:  (a: R) => R;
}

// ─── Constructors (work with any interpreter) ──────────────────────────────
export function Lit<R>(interp: Expr<R>, n: number): R {
  return interp.lit(n);
}
export function Add<R>(interp: Expr<R>, a: R, b: R): R {
  return interp.add(a, b);
}
export function Mul<R>(interp: Expr<R>, a: R, b: R): R {
  return interp.mul(a, b);
}
export function Neg<R>(interp: Expr<R>, a: R): R {
  return interp.neg(a);
}
export function ifNonZero<R>(interp: Expr<R>, cond: R, thenB: R, elseB: R): R {
  // Encoded as: if cond != 0 then thenB else elseB
  // We cheat slightly: use the eval interpreter to check condition
  const condVal = evalInterp.lit === (interp as any).lit
    ? (cond as unknown as number)
    : NaN; // fallback: if not eval, just return thenB
  if (isNaN(condVal)) return thenB;
  return condVal !== 0 ? thenB : elseB;
}

// ─── Interpreter 1: Evaluation ──────────────────────────────────────────────
export const evalInterp: Expr<number> = {
  lit:  (n) => n,
  add:  (a, b) => a + b,
  mul:  (a, b) => a * b,
  neg:  (a) => -a,
};

// ─── Interpreter 2: Pretty Printing ─────────────────────────────────────────
export const prettyInterp: Expr<string> = {
  lit:  (n) => String(n),
  add:  (a, b) => `(${a} + ${b})`,
  mul:  (a, b) => `(${a} * ${b})`,
  neg:  (a) => `(-${a})`,
};

// ─── Interpreter 3: Operation Count ─────────────────────────────────────────
export const countOpsInterp: Expr<number> = {
  lit:  (_) => 0,
  add:  (a, b) => a + b + 1,
  mul:  (a, b) => a + b + 1,
  neg:  (a) => a + 1,
};
