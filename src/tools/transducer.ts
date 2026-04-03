type Reducer<A, R> = (acc: R, value: A) => R;
type TransducerFn<A, B> = <R>(reducer: Reducer<B, R>) => Reducer<A, R>;

export class Transducer {
  static map<A, B>(fn: (value: A) => B): TransducerFn<A, B> {
    return reducer => (acc, value) => reducer(acc, fn(value));
  }

  static filter<A>(predicate: (value: A) => boolean): TransducerFn<A, A> {
    return reducer => (acc, value) => predicate(value) ? reducer(acc, value) : acc;
  }

  static take<A>(n: number): TransducerFn<A, A> {
    let count = 0;
    return reducer => (acc, value) => {
      if (count++ < n) return reducer(acc, value);
      return acc;
    };
  }

  static compose<A, B, C>(...xfs: TransducerFn<any, any>[]): TransducerFn<A, C> {
    return xfs.reduce((f, g) => reducer => f(g(reducer)));
  }

  static transduce<A, B, R>(
    xf: TransducerFn<A, B>,
    reducer: Reducer<B, R>,
    init: R,
    coll: A[]
  ): R {
    const xfReducer = xf(reducer);
    return coll.reduce(xfReducer, init);
  }

  static into<A, B>(to: B[], xf: TransducerFn<A, B>, from: A[]): B[] {
    return this.transduce(xf, (acc, x) => [...acc, x], to, from);
  }
}
