/** Writer Monad: pairs a value with an accumulated log/output */
export interface Writer<W, A> {
  value: A;
  log: W;
}

export function Writer<W, A>(value: A, log: W): Writer<W, A> {
  return { value, log };
}

export function runWriter<W, A>(w: Writer<W, A>): [A, W] {
  return [w.value, w.log];
}

export function evalWriter<W, A>(w: Writer<W, A>): A {
  return w.value;
}

export function execWriter<W, A>(w: Writer<W, A>): W {
  return w.log;
}

/** Return with empty log (requires empty monoid) */
export function pureWriter<W extends any[], A>(a: A): Writer<W, A> {
  return Writer(a, [] as unknown as W);
}

/** Log a value with unit result */
export function tell<W>(log: W): Writer<W, undefined> {
  return Writer(undefined, log);
}

/** Map over value and log */
export function mapWriter<W1, W2, A, B>(
  w: Writer<W1, A>,
  f: (a: A) => B,
  g: (log: W1) => W2
): Writer<W2, B> {
  return Writer(f(w.value), g(w.log));
}

/** Chain computations accumulating logs (arrays concatenated) */
export function bindWriter<W extends any[], A, B>(
  w: Writer<W, A>,
  f: (a: A) => Writer<W, B>
): Writer<W, B> {
  const w2 = f(w.value);
  return Writer(w2.value, ([...w.log, ...w2.log] as unknown) as W);
}

/** Attach the accumulated log to the value */
export function listen<W, A>(w: Writer<W, A>): Writer<W, [A, W]> {
  return Writer([w.value, w.log], w.log);
}
