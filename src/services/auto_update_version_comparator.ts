type UpdateType = 'major' | 'minor' | 'patch' | 'none';

export class AutoUpdateVersionComparator {
  constructor(private autoUpdateEnabled: boolean) {}

  private parse(v: string): [number, number, number] {
    const parts = v.replace(/^v/, '').split('.').map(Number);
    return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
  }

  private compare(current: string, latest: string): number {
    const [cMaj, cMin, cPat] = this.parse(current);
    const [lMaj, lMin, lPat] = this.parse(latest);
    if (cMaj !== lMaj) return lMaj - cMaj;
    if (cMin !== lMin) return lMin - cMin;
    return lPat - cPat;
  }

  shouldAutoUpdate(current: string, latest: string): boolean {
    if (!this.autoUpdateEnabled) return false;
    return this.compare(current, latest) > 0;
  }

  isBreakingChange(current: string, latest: string): boolean {
    const [cMaj] = this.parse(current);
    const [lMaj] = this.parse(latest);
    return lMaj > cMaj;
  }

  getUpdateType(current: string, latest: string): UpdateType {
    const [cMaj, cMin, cPat] = this.parse(current);
    const [lMaj, lMin, lPat] = this.parse(latest);
    if (lMaj > cMaj) return 'major';
    if (lMin > cMin) return 'minor';
    if (lPat > cPat) return 'patch';
    return 'none';
  }

  formatUpdateSummary(current: string, latest: string): string {
    const type = this.getUpdateType(current, latest);
    return `${type} update: ${current} → ${latest}`;
  }
}
