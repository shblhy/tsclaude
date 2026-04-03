/**
 * LinkedList - Linked list data structure
 */

class Node<T> {
  constructor(public value: T, public next: Node<T> | null = null) {}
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

  get(index: number): T | undefined {
    let current = this.head;
    let i = 0;
    while (current && i < index) {
      current = current.next;
      i++;
    }
    return current?.value;
  }

  remove(index: number): void {
    if (index === 0) {
      this.head = this.head?.next ?? null;
      this.length--;
      return;
    }

    let current = this.head;
    let i = 0;
    while (current && i < index - 1) {
      current = current.next;
      i++;
    }

    if (current?.next) {
      current.next = current.next.next;
      this.length--;
    }
  }

  size(): number {
    return this.length;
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
