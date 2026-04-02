export class Strategy<T, R> {
  private strategies: Map<string, (input: T) => R> = new Map();

  register(name: string, strategy: (input: T) => R): void {
    this.strategies.set(name, strategy);
  }

  execute(name: string, input: T): R {
    const strategy = this.strategies.get(name);
    if (!strategy) {
      throw new Error(`Unknown strategy: ${name}`);
    }
    return strategy(input);
  }

  has(name: string): boolean {
    return this.strategies.has(name);
  }
}
