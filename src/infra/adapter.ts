export class Adapter<S, T> {
  private source: S;
  private transform: (source: S) => T;

  constructor(source: S, transform: (source: S) => T) {
    this.source = source;
    this.transform = transform;
  }

  adapt(): T {
    return this.transform(this.source);
  }
}
