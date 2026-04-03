export class ConversationTagManager {
  private tags = new Map<string, Set<string>>();

  addTag(conversationId: string, tag: string): boolean {
    if (!this.tags.has(conversationId)) {
      this.tags.set(conversationId, new Set());
    }
    const set = this.tags.get(conversationId)!;
    if (set.has(tag)) return false;
    set.add(tag);
    return true;
  }

  removeTag(conversationId: string, tag: string): boolean {
    const set = this.tags.get(conversationId);
    if (!set) return false;
    return set.delete(tag);
  }

  getTags(conversationId: string): string[] {
    const set = this.tags.get(conversationId);
    if (!set) return [];
    return [...set];
  }

  findByTag(tag: string): string[] {
    const result: string[] = [];
    for (const [id, set] of this.tags) {
      if (set.has(tag)) result.push(id);
    }
    return result;
  }

  findByTags(tags: string[]): string[] {
    if (tags.length === 0) return [...this.tags.keys()];
    return [...this.tags.entries()]
      .filter(([, set]) => tags.every(t => set.has(t)))
      .map(([id]) => id);
  }

  getAllTags(): Set<string> {
    const all = new Set<string>();
    for (const set of this.tags.values()) {
      for (const t of set) all.add(t);
    }
    return all;
  }

  clearConversation(conversationId: string): void {
    this.tags.delete(conversationId);
  }

  renameTag(oldTag: string, newTag: string): number {
    let count = 0;
    for (const set of this.tags.values()) {
      if (set.has(oldTag)) {
        set.delete(oldTag);
        set.add(newTag);
        count++;
      }
    }
    return count;
  }

  stats(): Map<string, number> {
    const counts = new Map<string, number>();
    for (const set of this.tags.values()) {
      for (const tag of set) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return counts;
  }
}
