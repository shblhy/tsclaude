type SetArr = number[];

export class LaminarFamily {
  private sets: Set<number>[] = [];
  private originals: number[][] = [];

  add(elements: number[]): void {
    this.sets.push(new Set(elements));
    this.originals.push([...elements]);
  }

  isLaminar(): boolean {
    const sets = this.sets;
    for (let i = 0; i < sets.length; i++) {
      for (let j = i + 1; j < sets.length; j++) {
        const si = sets[i], sj = sets[j];
        // Check intersection
        let intersection = 0;
        for (const x of si) if (sj.has(x)) intersection++;
        
        if (intersection === 0) continue; // disjoint: ok
        if (intersection === si.size || intersection === sj.size) continue; // containment: ok
        return false; // partial overlap: not laminar
      }
    }
    return true;
  }

  findParent(elements: number[]): number[] | null {
    const target = new Set(elements);
    let bestParent: number[] | null = null;
    let bestSize = Infinity;
    
    for (let i = 0; i < this.sets.length; i++) {
      const s = this.sets[i];
      if (s.size <= target.size) continue;
      
      let contained = true;
      for (const x of target) {
        if (!s.has(x)) { contained = false; break; }
      }
      
      if (contained && s.size < bestSize) {
        bestSize = s.size;
        bestParent = this.originals[i];
      }
    }
    
    return bestParent;
  }
}
