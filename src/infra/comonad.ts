export class Comonad<W> {
  constructor(
    private readonly extractFn: <A>(wa: W) => A,
    private readonly extendFn: <A, B>(wa: W, fn: (wa: W) => B) => W
  ) {}

  static store<S, A>(): Comonad<{ state: S; get: (s: S) => A }> {
    return new Comonad(
      (store) => store.get(store.state),
      (store, fn) => ({
        state: store.state,
        get: (s: S) => fn({ state: s, get: store.get })
      })
    );
  }

  extract<A>(wa: W): A {
    return this.extractFn(wa);
  }

  extend<A, B>(wa: W, fn: (wa: W) => B): W {
    return this.extendFn(wa, fn);
  }

  duplicate(wa: W): W {
    return this.extendFn(wa, (w) => w);
  }
}
