interface Fragment {
  id: string;
  content: string;
  priority: number;
}

interface MergerOptions {
  separator?: string;
}

export class ContextWindowFragmentMerger {
  private fragments = new Map<string, Fragment>();
  private readonly separator: string;

  constructor(options: MergerOptions = {}) {
    this.separator = options.separator ?? "\n";
  }

  addFragment(fragment: Fragment): void {
    this.fragments.set(fragment.id, fragment);
  }

  removeFragment(id: string): void {
    this.fragments.delete(id);
  }

  hasFragment(id: string): boolean {
    return this.fragments.has(id);
  }

  merge(): string {
    const sorted = [...this.fragments.values()].sort((a, b) => b.priority - a.priority);
    return sorted.map(f => f.content).join(this.separator);
  }

  get fragmentCount(): number {
    return this.fragments.size;
  }

  get totalChars(): number {
    let total = 0;
    for (const f of this.fragments.values()) total += f.content.length;
    return total;
  }

  fitsInBudget(budget: number): boolean {
    return this.totalChars <= budget;
  }

  clear(): void {
    this.fragments.clear();
  }
}
