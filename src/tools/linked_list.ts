class Node<T> {
  constructor(
    public value: T,
    public next: Node<T> | null = null
  ) {}
}

export class LinkedList<T> {
  private head: Node<T> | null = null;
  private length = 0;

  append(value: T): void {
    const node = new Node(value);
    if (!this.head) {
      this.head = node;
    } else {
      let current = this.head;
      while (current.next) {
        current = current.next;
      }
      current.next = node;
    }
    this.length++;
  }

  prepend(value: T): void {
    const node = new Node(value, this.head);
    this.head = node;
    this.length++;
  }

  insertAt(index: number, value: T): void {
    if (index === 0) {
      this.prepend(value);
      return;
    }

    const node = new Node(value);
    let current = this.head;
    let prev: Node<T> | null = null;
    let i = 0;

    while (current && i < index) {
      prev = current;
      current = current.next;
      i++;
    }

    if (prev) {
      node.next = current;
      prev.next = node;
      this.length++;
    }
  }

  remove(value: T): void {
    if (!this.head) return;

    if (this.head.value === value) {
      this.head = this.head.next;
      this.length--;
      return;
    }

    let current = this.head;
    while (current.next) {
      if (current.next.value === value) {
        current.next = current.next.next;
        this.length--;
        return;
      }
      current = current.next;
    }
  }

  removeAt(index: number): void {
    if (!this.head) return;

    if (index === 0) {
      this.head = this.head.next;
      this.length--;
      return;
    }

    let current = this.head;
    let i = 0;

    while (current.next && i < index - 1) {
      current = current.next;
      i++;
    }

    if (current.next) {
      current.next = current.next.next;
      this.length--;
    }
  }

  find(value: T): T | undefined {
    let current = this.head;
    while (current) {
      if (current.value === value) return current.value;
      current = current.next;
    }
    return undefined;
  }

  size(): number {
    return this.length;
  }

  isEmpty(): boolean {
    return this.length === 0;
  }

  clear(): void {
    this.head = null;
    this.length = 0;
  }

  toArray(): T[] {
    const result: T[] = [];
    let current = this.head;
    while (current) {
      result.push(current.value);
      current = current.next;
    }
    return result;
  }
}
