export class Writer<W, A> {
  constructor(private readonly value: A, private readonly log: W[]) {}

  static of<W, A>(value: A, log: W[]): Writer<W, A> {
    return new Writer(value, log);
  }

  static tell<W>(log: W[]): Writer<W, void> {
    return new Writer(undefined as void, log);
  }

  run(): [A, W[]] {
    return [this.value, this.log];
  }

  map<B>(fn: (a: A) => B): Writer<W, B> {
    return new Writer(fn(this.value), this.log);
  }

  flatMap<B>(fn: (a: A) => Writer<W, B>): Writer<W, B> {
    const [b, log2] = fn(this.value).run();
    return new Writer(b, [...this.log, ...log2]);
  }

  execWriter(): W[] {
    return this.log;
  }

  evalWriter(): A {
    return this.value;
  }
}
