export class WorktreeBranchNamer {
  sanitize(input: string): string {
    return input
      .toLowerCase()
      .replace(/[^a-z0-9\-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }

  generate(agentId: string, task: string): string {
    const safeAgent = this.sanitize(agentId);
    const safeTask = this.sanitize(task);
    return `${safeAgent}-${safeTask}`;
  }

  isValidBranchName(name: string): boolean {
    if (!name) return false;
    if (name.includes(' ')) return false;
    if (name.endsWith('.lock')) return false;
    if (/[~^:?*\\[\]@{}\x00-\x1f\x7f]/.test(name)) return false;
    return true;
  }

  parseWorktreePath(branchName: string): { agent: string; task: string } | null {
    if (!branchName) return null;
    const idx = branchName.indexOf('-');
    if (idx < 0) return { agent: branchName, task: '' };
    return { agent: branchName.slice(0, idx), task: branchName.slice(idx + 1) };
  }

  generateUnique(agentId: string, task: string, existing: string[]): string {
    const base = this.generate(agentId, task);
    if (!existing.includes(base)) return base;
    let i = 2;
    while (existing.includes(`${base}-${i}`)) i++;
    return `${base}-${i}`;
  }
}
