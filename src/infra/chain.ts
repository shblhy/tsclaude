export class Chain<T> {
  private handlers: Array<(input: T) => T> = [];

  add(handler: (input: T) => T): void {
    this.handlers.push(handler);
  }

  execute(input: T): T {
    let result = input;
    for (const handler of this.handlers) {
      result = handler(result);
    }
    return result;
  }

  clear(): void {
    this.handlers = [];
  }
}
