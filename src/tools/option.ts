export class Option<T> {
  private constructor(private readonly value?: T) {}

  static some<T>(value: T): Option<T> {
    return new Option(value);
  }

  static none<T>(): Option<T> {
    return new Option<T>();
  }

  isSome(): boolean {
    return this.value !== undefined;
  }

  isNone(): boolean {
    return this.value === undefined;
  }

  map<U>(fn: (value: T) => U): Option<U> {
    return this.isSome() ? Option.some(fn(this.value!)) : Option.none();
  }

  flatMap<U>(fn: (value: T) => Option<U>): Option<U> {
    return this.isSome() ? fn(this.value!) : Option.none();
  }

  getOrElse(defaultValue: T): T {
    return this.isSome() ? this.value! : defaultValue;
  }

  filter(predicate: (value: T) => boolean): Option<T> {
    return this.isSome() && predicate(this.value!) ? this : Option.none();
  }

  orElse(fn: () => Option<T>): Option<T> {
    return this.isSome() ? this : fn();
  }
}
