export enum TodoStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
}

export interface TodoItem {
  id: string
  text: string
  status: TodoStatus
}

export class TodoItemStateManager {
  private items: Map<string, TodoItem> = new Map()

  add(item: TodoItem): void {
    this.items.set(item.id, { ...item })
  }

  get(id: string): TodoItem | undefined {
    const item = this.items.get(id)
    return item ? { ...item } : undefined
  }

  markInProgress(id: string): void {
    const item = this.items.get(id)
    if (item) item.status = TodoStatus.IN_PROGRESS
  }

  markDone(id: string): void {
    const item = this.items.get(id)
    if (item) item.status = TodoStatus.DONE
  }

  remove(id: string): void {
    this.items.delete(id)
  }

  all(): TodoItem[] {
    return [...this.items.values()].map(i => ({ ...i }))
  }

  filterByStatus(status: TodoStatus): TodoItem[] {
    return this.all().filter(i => i.status === status)
  }

  pendingCount(): number {
    return this.filterByStatus(TodoStatus.PENDING).length
  }

  doneCount(): number {
    return this.filterByStatus(TodoStatus.DONE).length
  }

  clear(): void {
    this.items.clear()
  }
}
