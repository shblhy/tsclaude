export class Graph<T> {
  private adjacencyList = new Map<T, Set<T>>();

  addVertex(vertex: T): void {
    if (!this.adjacencyList.has(vertex)) {
      this.adjacencyList.set(vertex, new Set());
    }
  }

  addEdge(from: T, to: T): void {
    this.addVertex(from);
    this.addVertex(to);
    this.adjacencyList.get(from)!.add(to);
  }

  hasVertex(vertex: T): boolean {
    return this.adjacencyList.has(vertex);
  }

  hasEdge(from: T, to: T): boolean {
    return this.adjacencyList.get(from)?.has(to) ?? false;
  }

  getNeighbors(vertex: T): T[] {
    return Array.from(this.adjacencyList.get(vertex) ?? []);
  }

  removeVertex(vertex: T): void {
    this.adjacencyList.delete(vertex);
    for (const neighbors of this.adjacencyList.values()) {
      neighbors.delete(vertex);
    }
  }

  removeEdge(from: T, to: T): void {
    this.adjacencyList.get(from)?.delete(to);
  }

  traverseDFS(start: T, callback: (vertex: T) => void): void {
    const visited = new Set<T>();

    const dfs = (vertex: T) => {
      if (visited.has(vertex)) return;
      visited.add(vertex);
      callback(vertex);

      for (const neighbor of this.adjacencyList.get(vertex) ?? []) {
        dfs(neighbor);
      }
    };

    dfs(start);
  }

  traverseBFS(start: T, callback: (vertex: T) => void): void {
    const visited = new Set<T>();
    const queue: T[] = [start];

    while (queue.length > 0) {
      const vertex = queue.shift()!;
      if (visited.has(vertex)) continue;

      visited.add(vertex);
      callback(vertex);

      for (const neighbor of this.adjacencyList.get(vertex) ?? []) {
        if (!visited.has(neighbor)) {
          queue.push(neighbor);
        }
      }
    }
  }
}
