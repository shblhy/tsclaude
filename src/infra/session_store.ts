export type Session = {
  id: string
  createdAt: number
  data: Record<string, unknown>
  lastAccessedAt?: number
}

export class SessionStore {
  private sessions = new Map<string, Session>()

  set(id: string, session: Session): void {
    session.lastAccessedAt = Date.now()
    this.sessions.set(id, session)
  }

  get(id: string): Session | undefined {
    const session = this.sessions.get(id)
    if (session) {
      session.lastAccessedAt = Date.now()
    }
    return session
  }

  has(id: string): boolean {
    return this.sessions.has(id)
  }

  delete(id: string): boolean {
    return this.sessions.delete(id)
  }

  list(): Session[] {
    return Array.from(this.sessions.values())
  }

  clear(): void {
    this.sessions.clear()
  }

  size(): number {
    return this.sessions.size
  }
}
