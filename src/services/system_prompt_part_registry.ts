interface PartEntry { content: string; priority: number }

export class SystemPromptPartRegistry {
  private parts = new Map<string, PartEntry>();

  register(name: string, content: string, priority = 0): void {
    this.parts.set(name, { content, priority });
  }

  remove(name: string): void {
    this.parts.delete(name);
  }

  hasPart(name: string): boolean {
    return this.parts.has(name);
  }

  getPriority(name: string): number {
    return this.parts.get(name)?.priority ?? 0;
  }

  build(separator = '\n\n'): string {
    return Array.from(this.parts.values()).map(p => p.content).join(separator);
  }

  buildOrdered(separator = '\n\n'): string {
    return Array.from(this.parts.values())
      .sort((a, b) => b.priority - a.priority)
      .map(p => p.content)
      .join(separator);
  }
}
