export class Either<L, R> {
  private constructor(
    private readonly left?: L,
    private readonly right?: R,
    private readonly isL = false
  ) {}

  static left<L, R>(value: L): Either<L, R> {
    return new Either<L, R>(value, undefined, true);
  }

  static right<L, R>(value: R): Either<L, R> {
    return new Either<L, R>(undefined, value, false);
  }

  isLeft(): boolean {
    return this.isL;
  }

  isRight(): boolean {
    return !this.isL;
  }

  map<U>(fn: (value: R) => U): Either<L, U> {
    return this.isL ? Either.left(this.left!) : Either.right(fn(this.right!));
  }

  flatMap<U>(fn: (value: R) => Either<L, U>): Either<L, U> {
    return this.isL ? Either.left(this.left!) : fn(this.right!);
  }

  getOrElse(defaultValue: R): R {
    return this.isL ? defaultValue : this.right!;
  }

  fold<U>(leftFn: (left: L) => U, rightFn: (right: R) => U): U {
    return this.isL ? leftFn(this.left!) : rightFn(this.right!);
  }
}
