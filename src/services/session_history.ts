import { CursorPagination, type CursorPaginationOptions, type CursorPaginationResult } from '../infra/cursor_pagination.js'

export interface SessionEvent {
  id: string
  type: string
  content: string
  timestamp?: number
}

export class SessionHistory {
  private events: SessionEvent[] = []

  addEvent(event: SessionEvent): void {
    this.events.push({ ...event, timestamp: event.timestamp ?? Date.now() })
  }

  getEvents(): SessionEvent[] {
    return [...this.events]
  }

  getPage(options: CursorPaginationOptions): CursorPaginationResult<SessionEvent> {
    return CursorPagination.paginate(this.events, options, event => event.id)
  }

  getLatest(limit: number): SessionEvent[] {
    return this.events.slice(-limit)
  }

  clear(): void {
    this.events = []
  }
}
