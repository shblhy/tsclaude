interface SemVer { major: number; minor: number; patch: number }

export class StartupVersionChecker {
  parseVersion(v: string): SemVer | null {
    const clean = v.startsWith('v') ? v.slice(1) : v;
    const m = clean.match(/^(\d+)\.(\d+)\.(\d+)$/);
    if (!m) return null;
    return { major: +m[1], minor: +m[2], patch: +m[3] };
  }

  compare(a: string, b: string): -1 | 0 | 1 {
    const va = this.parseVersion(a);
    const vb = this.parseVersion(b);
    if (!va || !vb) return 0;
    if (va.major !== vb.major) return va.major > vb.major ? 1 : -1;
    if (va.minor !== vb.minor) return va.minor > vb.minor ? 1 : -1;
    if (va.patch !== vb.patch) return va.patch > vb.patch ? 1 : -1;
    return 0;
  }

  isOutdated(current: string, latest: string): boolean {
    return this.compare(current, latest) < 0;
  }

  formatUpdateMessage(current: string, latest: string): string {
    return `Update available: ${current} → ${latest}`;
  }

  isMajorUpdate(current: string, latest: string): boolean {
    const c = this.parseVersion(current);
    const l = this.parseVersion(latest);
    if (!c || !l) return false;
    return l.major > c.major;
  }
}
