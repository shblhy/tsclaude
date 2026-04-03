export class State<S, A> {
  constructor(private readonly runState: (s: S) => [A, S]) {}

  static get<S>(): State<S, S> {
    return new State(s => [s, s]);
  }

  static put<S>(s: S): State<S, void> {
    return new State(() => [undefined as void, s]);
  }

  static modify<S>(fn: (s: S) => S): State<S, void> {
    return new State(s => [undefined as void, fn(s)]);
  }

  run(s: S): [A, S] {
    return this.runState(s);
  }

  map<B>(fn: (a: A) => B): State<S, B> {
    return new State(s => {
      const [a, s2] = this.runState(s);
      return [fn(a), s2];
    });
  }

  flatMap<B>(fn: (a: A) => State<S, B>): State<S, B> {
    return new State(s => {
      const [a, s2] = this.runState(s);
      return fn(a).runState(s2);
    });
  }

  evalState(s: S): A {
    return this.runState(s)[0];
  }

  execState(s: S): S {
    return this.runState(s)[1];
  }
}
