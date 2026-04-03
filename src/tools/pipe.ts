class Pipeline<T> {
  constructor(private val: T) {}

  pipe<U>(fn: (value: T) => U): Pipeline<U> {
    return new Pipeline(fn(this.val));
  }

  pipeIf<U>(condition: boolean, fn: (value: T) => U): Pipeline<T | U> {
    return condition ? this.pipe(fn) : this;
  }

  tap(fn: (value: T) => void): Pipeline<T> {
    fn(this.val);
    return this;
  }

  value(): T {
    return this.val;
  }
}

class AsyncPipeline<T> {
  constructor(private val: Promise<T>) {}

  pipe<U>(fn: (value: T) => Promise<U>): AsyncPipeline<U> {
    return new AsyncPipeline(this.val.then(fn));
  }

  async value(): Promise<T> {
    return this.val;
  }
}

export class Pipe {
  static create<T>(value: T): Pipeline<T> {
    return new Pipeline(value);
  }

  static createAsync<T>(value: T): AsyncPipeline<T> {
    return new AsyncPipeline(Promise.resolve(value));
  }

  static through<T>(value: T, ...fns: Array<(val: any) => any>): any {
    return fns.reduce((acc, fn) => fn(acc), value);
  }

  static compose<T>(...fns: Array<(val: any) => any>): (value: T) => any {
    return (value: T) => fns.reduce((acc, fn) => fn(acc), value);
  }
}
