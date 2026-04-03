export class WorkspaceGitStatusMonitor {
  private _lines: string[] | null = null;

  ingestStatus(lines: string[]): void {
    this._lines = lines;
  }

  get hasCachedStatus(): boolean {
    return this._lines !== null;
  }

  private getFilesByPrefix(prefix: string): string[] {
    if (!this._lines) return [];
    return this._lines
      .filter(l => l.startsWith(prefix))
      .map(l => l.slice(prefix.length).trim());
  }

  get modifiedFiles(): string[] {
    return this.getFilesByPrefix("M  ");
  }

  get addedFiles(): string[] {
    return this.getFilesByPrefix("A  ");
  }

  get deletedFiles(): string[] {
    return this.getFilesByPrefix("D  ");
  }

  get untrackedFiles(): string[] {
    return this.getFilesByPrefix("?? ");
  }

  get isDirty(): boolean {
    return (this._lines?.length ?? 0) > 0;
  }

  get totalChanges(): number {
    return this._lines?.length ?? 0;
  }

  hasFile(path: string): boolean {
    if (!this._lines) return false;
    return this._lines.some(l => l.includes(path));
  }

  clear(): void {
    this._lines = null;
  }
}
