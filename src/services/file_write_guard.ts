const PROTECTED_PREFIXES = ['/etc/', '/root/', '/proc/', '/sys/', '/dev/'];
const PROTECTED_FILES = ['/etc/passwd', '/etc/hosts', '/etc/shadow'];

export class FileWriteGuard {
  private allowedRoots: string[] = [];

  constructor(allowedRoots: string[] = []) {
    this.allowedRoots = allowedRoots;
  }

  isSensitivePath(path: string): boolean {
    return PROTECTED_PREFIXES.some(p => path.startsWith(p)) || PROTECTED_FILES.includes(path);
  }

  isAllowed(path: string): boolean {
    if (this.allowedRoots.some(r => path.startsWith(r + '/'))) return true;
    if (PROTECTED_FILES.includes(path)) return false;
    if (PROTECTED_PREFIXES.some(p => path.startsWith(p))) return false;
    return true;
  }

  addAllowedRoot(root: string): void {
    this.allowedRoots.push(root);
  }

  validate(path: string): { allowed: boolean; reason?: string } {
    if (this.isAllowed(path)) return { allowed: true };
    return { allowed: false, reason: `Write to ${path} is not allowed: protected path` };
  }
}
