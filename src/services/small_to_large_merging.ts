// Small-to-Large Merging: merge smaller set into larger for O(n log n) total cost

export class SmallToLargeMerger<T> {
  private sets: Map<number, Set<T>> = new Map();
  private nextId = 0;

  makeSet(items: T[]): number {
    const id = this.nextId++;
    this.sets.set(id, new Set(items));
    return id;
  }

  merge(idA: number, idB: number): number {
    const setA = this.sets.get(idA)!;
    const setB = this.sets.get(idB)!;
    // Always merge smaller into larger
    const [larger, smaller, largerId, smallerId] =
      setA.size >= setB.size
        ? [setA, setB, idA, idB]
        : [setB, setA, idB, idA];
    for (const item of smaller) {
      larger.add(item);
    }
    this.sets.delete(smallerId);
    return largerId;
  }

  getSet(id: number): Set<T> {
    return this.sets.get(id)!;
  }

  size(id: number): number {
    return this.sets.get(id)!.size;
  }

  contains(id: number, item: T): boolean {
    return this.sets.get(id)!.has(item);
  }
}
