export class Task<A> {
  constructor(private readonly computation: () => Promise<A>) {}

  static of<A>(value: A): Task<A> {
    return new Task(() => Promise.resolve(value));
  }

  static rejected<A>(error: Error): Task<A> {
    return new Task(() => Promise.reject(error));
  }

  run(): Promise<A> {
    return this.computation();
  }

  map<B>(fn: (a: A) => B | Promise<B>): Task<B> {
    return new Task(async () => fn(await this.computation()));
  }

  flatMap<B>(fn: (a: A) => Task<B>): Task<B> {
    return new Task(async () => fn(await this.computation()).run());
  }

  fork(onReject: (error: Error) => void, onResolve: (value: A) => void): void {
    this.computation().then(onResolve).catch(onReject);
  }
}
