type Strategy = 'round-robin' | 'random' | 'least-connections'

export class LoadBalancer<T> {
  private index = 0
  private connections = new Map<T, number>()

  constructor(
    private servers: T[],
    private strategy: Strategy = 'round-robin'
  ) {
    for (const server of servers) {
      this.connections.set(server, 0)
    }
  }

  next(): T {
    if (this.servers.length === 0) {
      throw new Error('No servers available')
    }

    switch (this.strategy) {
      case 'round-robin':
        return this.roundRobin()
      case 'random':
        return this.random()
      case 'least-connections':
        return this.leastConnections()
    }
  }

  private roundRobin(): T {
    const server = this.servers[this.index]
    this.index = (this.index + 1) % this.servers.length
    return server
  }

  private random(): T {
    const index = Math.floor(Math.random() * this.servers.length)
    return this.servers[index]
  }

  private leastConnections(): T {
    let minServer = this.servers[0]
    let minConnections = this.connections.get(minServer) ?? 0

    for (const server of this.servers) {
      const count = this.connections.get(server) ?? 0
      if (count < minConnections) {
        minConnections = count
        minServer = server
      }
    }

    return minServer
  }

  incrementConnections(server: T): void {
    const current = this.connections.get(server) ?? 0
    this.connections.set(server, current + 1)
  }

  decrementConnections(server: T): void {
    const current = this.connections.get(server) ?? 0
    this.connections.set(server, Math.max(0, current - 1))
  }

  getConnections(server: T): number {
    return this.connections.get(server) ?? 0
  }

  addServer(server: T): void {
    this.servers.push(server)
    this.connections.set(server, 0)
  }

  removeServer(server: T): void {
    this.servers = this.servers.filter(s => s !== server)
    this.connections.delete(server)
  }
}
