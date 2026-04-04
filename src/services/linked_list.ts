/**
 * LinkedList - 泛型双向链表
 *
 * 支持 O(1) 头尾插入和删除操作。
 */

interface Node<T> {
  value: T;
  prev: Node<T> | null;
  next: Node<T> | null;
}

export class LinkedList<T> {
  private head: Node<T> | null = null;
  private tail: Node<T> | null = null;
  private length = 0;

  /** 在尾部添加元素 */
  pushBack(value: T): void {
    const node: Node<T> = { value, prev: this.tail, next: null };
    if (this.tail) this.tail.next = node;
    else this.head = node;
    this.tail = node;
    this.length++;
  }

  /** 在头部添加元素 */
  pushFront(value: T): void {
    const node: Node<T> = { value, prev: null, next: this.head };
    if (this.head) this.head.prev = node;
    else this.tail = node;
    this.head = node;
    this.length++;
  }

  /** 移除并返回头部元素 */
  popFront(): T | undefined {
    if (!this.head) return undefined;
    const value = this.head.value;
    this.head = this.head.next;
    if (this.head) this.head.prev = null;
    else this.tail = null;
    this.length--;
    return value;
  }

  /** 移除并返回尾部元素 */
  popBack(): T | undefined {
    if (!this.tail) return undefined;
    const value = this.tail.value;
    this.tail = this.tail.prev;
    if (this.tail) this.tail.next = null;
    else this.head = null;
    this.length--;
    return value;
  }

  /** 查看头部元素（不移除） */
  peekFront(): T | undefined {
    return this.head?.value;
  }

  /** 查看尾部元素（不移除） */
  peekBack(): T | undefined {
    return this.tail?.value;
  }

  /** 转为数组 */
  toArray(): T[] {
    const result: T[] = [];
    let cur = this.head;
    while (cur) { result.push(cur.value); cur = cur.next; }
    return result;
  }

  /** 链表长度 */
  size(): number { return this.length; }

  /** 是否为空 */
  isEmpty(): boolean { return this.length === 0; }

  /** 清空链表 */
  clear(): void {
    this.head = null;
    this.tail = null;
    this.length = 0;
  }
}
