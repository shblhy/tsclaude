/**
 * Coyoneda lemma: any type constructor F can be treated as a Functor
 * by storing the mapping function alongside the value. This allows
 * map fusion - multiple maps are composed without running them until lowered.
 */
export interface Coyoneda<F, A> {
  tag: "Coyoneda";
  /** The stored pivot value (the original functor over some B) */
  pivot: F;
  /** The accumulated mapping function B -> A */
  f: (b: any) => A;
}

export function Coyoneda<F, A>(pivot: F, f: (b: any) => A): Coyoneda<F, A> {
  return { tag: "Coyoneda", pivot, f };
}

/** Lift: create Coyoneda with identity function */
export function liftCoyoneda<F>(fa: F): Coyoneda<F, any> {
  return Coyoneda(fa, (x) => x);
}

/**
 * Lower: apply the accumulated function to the functor.
 * Requires the caller to provide the fmap implementation.
 */
export function lowerCoyoneda<F, A>(
  cy: Coyoneda<F, A>,
  fmap: (fa: F) => A
): A {
  return fmap(cy.pivot);
}

/** Map: fuse the new function with the existing one (no actual application) */
export function mapCoyoneda<F, A, B>(
  cy: Coyoneda<F, A>,
  g: (a: A) => B
): Coyoneda<F, B> {
  return Coyoneda(cy.pivot, (x) => g(cy.f(x)));
}

/** Hoist: change the underlying functor using a natural transformation */
export function hoistCoyoneda<F, G, A>(
  cy: Coyoneda<F, A>,
  nat: (fa: F) => G
): Coyoneda<G, A> {
  return Coyoneda(nat(cy.pivot), cy.f);
}
