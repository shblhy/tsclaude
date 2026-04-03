interface Message {
  role: string;
  content: string;
}

interface DiffResult {
  added: number;
  removed: number;
  changed: number;
  total: number;
}

export class SessionReplayDiffer {
  diff(base: Message[], replay: Message[]): DiffResult {
    const minLen = Math.min(base.length, replay.length);
    let changed = 0;
    for (let i = 0; i < minLen; i++) {
      if (base[i].role !== replay[i].role || base[i].content !== replay[i].content) {
        changed++;
      }
    }
    const added = Math.max(0, replay.length - base.length);
    const removed = Math.max(0, base.length - replay.length);
    return { added, removed, changed, total: replay.length };
  }

  isIdentical(base: Message[], replay: Message[]): boolean {
    const d = this.diff(base, replay);
    return d.added === 0 && d.removed === 0 && d.changed === 0;
  }

  divergenceIndex(base: Message[], replay: Message[]): number {
    const minLen = Math.min(base.length, replay.length);
    for (let i = 0; i < minLen; i++) {
      if (base[i].role !== replay[i].role || base[i].content !== replay[i].content) {
        return i;
      }
    }
    if (base.length !== replay.length) return minLen;
    return -1;
  }
}
