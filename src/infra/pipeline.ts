type PipeFn<T> = (value: T) => T | Promise<T>;

export class Pipeline<T> {
  private steps: PipeFn<T>[] = [];

  pipe(fn: PipeFn<T>): Pipeline<T> {
    this.steps.push(fn);
    return this;
  }

  tap(fn: (value: T) => void): Pipeline<T> {
    this.steps.push(value => {
      fn(value);
      return value;
    });
    return this;
  }

  execute(value: T): T {
    let result = value;
    for (const step of this.steps) {
      const output = step(result);
      if (output instanceof Promise) {
        throw new Error('Use executeAsync for async pipelines');
      }
      result = output;
    }
    return result;
  }

  async executeAsync(value: T): Promise<T> {
    let result = value;
    for (const step of this.steps) {
      result = await step(result);
    }
    return result;
  }

  clone(): Pipeline<T> {
    const cloned = new Pipeline<T>();
    cloned.steps = [...this.steps];
    return cloned;
  }

  reset(): void {
    this.steps = [];
  }
}
