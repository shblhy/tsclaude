export class Decorator<T extends (...args: any[]) => any> {
  private fn: T;
  private beforeHooks: Array<() => void> = [];
  private afterHooks: Array<() => void> = [];

  constructor(fn: T) {
    this.fn = fn;
  }

  before(hook: () => void): void {
    this.beforeHooks.push(hook);
  }

  after(hook: () => void): void {
    this.afterHooks.push(hook);
  }

  execute(...args: Parameters<T>): ReturnType<T> {
    for (const hook of this.beforeHooks) {
      hook();
    }

    const result = this.fn(...args);

    for (const hook of this.afterHooks) {
      hook();
    }

    return result;
  }
}
