export class Future<T> {
  private promise: Promise<T>;
  private resolveFn!: (value: T) => void;
  private rejectFn!: (error: Error) => void;
  private state: 'pending' | 'resolved' | 'rejected' = 'pending';

  constructor() {
    this.promise = new Promise<T>((resolve, reject) => {
      this.resolveFn = resolve;
      this.rejectFn = reject;
    });
  }

  resolve(value: T): void {
    if (this.state === 'pending') {
      this.state = 'resolved';
      this.resolveFn(value);
    }
  }

  reject(error: Error): void {
    if (this.state === 'pending') {
      this.state = 'rejected';
      this.rejectFn(error);
    }
  }

  get(): Promise<T> {
    return this.promise;
  }

  isResolved(): boolean {
    return this.state === 'resolved';
  }

  isRejected(): boolean {
    return this.state === 'rejected';
  }

  isPending(): boolean {
    return this.state === 'pending';
  }
}
