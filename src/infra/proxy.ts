export class Proxy<T extends object> {
  private target: T;
  private getHandler?: (prop: string) => void;
  private setHandler?: (prop: string, value: any) => void;

  constructor(target: T) {
    this.target = target;
  }

  onGet(handler: (prop: string) => void): void {
    this.getHandler = handler;
  }

  onSet(handler: (prop: string, value: any) => void): void {
    this.setHandler = handler;
  }

  get(): T {
    return new globalThis.Proxy(this.target, {
      get: (target, prop) => {
        if (this.getHandler && typeof prop === 'string') {
          this.getHandler(prop);
        }
        return target[prop as keyof T];
      },
      set: (target, prop, value) => {
        if (this.setHandler && typeof prop === 'string') {
          this.setHandler(prop, value);
        }
        target[prop as keyof T] = value;
        return true;
      },
    });
  }
}
