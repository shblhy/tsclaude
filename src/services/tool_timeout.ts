export class ToolTimeout {
  constructor(private readonly defaultTimeout = 30000) {}

  async execute<T>(fn: () => Promise<T>, timeout?: number): Promise<T> {
    const ms = timeout ?? this.defaultTimeout;
    return Promise.race([
      fn(),
      new Promise<T>((_, reject) =>
        setTimeout(() => reject(new Error(`Operation timeout after ${ms}ms`)), ms)
      )
    ]);
  }
}
