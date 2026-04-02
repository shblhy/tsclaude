export class ErrorHandler {
  static wrap<T extends (...args: any[]) => any>(fn: T): (...args: Parameters<T>) => ReturnType<T> | null {
    return (...args: Parameters<T>) => {
      try {
        return fn(...args);
      } catch {
        return null;
      }
    };
  }

  static wrapAsync<T extends (...args: any[]) => Promise<any>>(
    fn: T
  ): (...args: Parameters<T>) => Promise<Awaited<ReturnType<T>> | null> {
    return async (...args: Parameters<T>) => {
      try {
        return await fn(...args);
      } catch {
        return null;
      }
    };
  }

  static withDefault<T extends (...args: any[]) => any, D>(
    fn: T,
    defaultValue: D
  ): (...args: Parameters<T>) => ReturnType<T> | D {
    return (...args: Parameters<T>) => {
      try {
        return fn(...args);
      } catch {
        return defaultValue;
      }
    };
  }

  static withCallback<T extends (...args: any[]) => any>(
    fn: T,
    onError: (error: Error) => void
  ): (...args: Parameters<T>) => ReturnType<T> | null {
    return (...args: Parameters<T>) => {
      try {
        return fn(...args);
      } catch (err) {
        onError(err as Error);
        return null;
      }
    };
  }

  static isType(error: Error, type: new (...args: any[]) => Error): boolean {
    return error instanceof type;
  }

  static format(error: Error): string {
    return `${error.name}: ${error.message}`;
  }
}
