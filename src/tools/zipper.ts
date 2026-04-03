export class Zipper<T> {
  constructor(
    private readonly left: T[],
    private readonly focus: T,
    private readonly right: T[]
  ) {}

  static fromArray<T>(arr: T[]): Zipper<T> {
    return new Zipper([], arr[0], arr.slice(1));
  }

  current(): T {
    return this.focus;
  }

  next(): Zipper<T> | null {
    if (this.right.length === 0) return null;
    return new Zipper(
      [...this.left, this.focus],
      this.right[0],
      this.right.slice(1)
    );
  }

  prev(): Zipper<T> | null {
    if (this.left.length === 0) return null;
    return new Zipper(
      this.left.slice(0, -1),
      this.left[this.left.length - 1],
      [this.focus, ...this.right]
    );
  }

  update(value: T): Zipper<T> {
    return new Zipper(this.left, value, this.right);
  }

  insert(value: T): Zipper<T> {
    return new Zipper(this.left, this.focus, [value, ...this.right]);
  }

  delete(): Zipper<T> | null {
    if (this.right.length > 0) {
      return new Zipper(this.left, this.right[0], this.right.slice(1));
    }
    if (this.left.length > 0) {
      return new Zipper(this.left.slice(0, -1), this.left[this.left.length - 1], []);
    }
    return null;
  }

  toArray(): T[] {
    return [...this.left, this.focus, ...this.right];
  }
}
