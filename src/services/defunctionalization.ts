/**
 * Defunctionalization: replace higher-order functions with first-class data tags.
 * Instead of passing lambdas, we pass data constructors and use a single
 * "apply" function to interpret them. Enables serialization, analysis, and
 * optimization of function representations.
 */

// ─── Math function representation ──────────────────────────────────────────
export type MathFn =
  | { tag: "Add"; n: number }
  | { tag: "Mul"; n: number }
  | { tag: "Negate" }
  | { tag: "Compose"; f: MathFn; g: MathFn };  // apply f after g

export function Add(n: number): MathFn { return { tag: "Add", n }; }
export function Mul(n: number): MathFn { return { tag: "Mul", n }; }
export function Negate(): MathFn { return { tag: "Negate" }; }
export function Compose(f: MathFn, g: MathFn): MathFn { return { tag: "Compose", f, g }; }

/** The single interpreter / apply function */
export function apply(fn: MathFn, x: number): number {
  switch (fn.tag) {
    case "Add":     return x + fn.n;
    case "Mul":     return x * fn.n;
    case "Negate":  return -x;
    case "Compose": return apply(fn.f, apply(fn.g, x));
  }
}

/** Alternative interpreter (same semantics, demonstrates substitutability) */
export function evalFn(fn: MathFn, x: number): number {
  return apply(fn, x);
}

// ─── List transformation representation ─────────────────────────────────────
export type ListFn =
  | { tag: "MapFn"; fn: MathFn }
  | { tag: "FilterFn"; pred: "even" | "odd" | "positive" };

export function MapFn(fn: MathFn): ListFn { return { tag: "MapFn", fn }; }
export function FilterFn(pred: "even" | "odd" | "positive"): ListFn {
  return { tag: "FilterFn", pred };
}

export function evalListFn(fn: ListFn, xs: number[]): number[] {
  switch (fn.tag) {
    case "MapFn":
      return xs.map((x) => apply(fn.fn, x));
    case "FilterFn":
      switch (fn.pred) {
        case "even":     return xs.filter((x) => x % 2 === 0);
        case "odd":      return xs.filter((x) => x % 2 !== 0);
        case "positive": return xs.filter((x) => x > 0);
      }
  }
}
