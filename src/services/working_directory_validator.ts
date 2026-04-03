interface ValidationResult { valid: boolean; error?: string }

export class WorkingDirectoryValidator {
  isAbsolute(path: string): boolean {
    return path.startsWith('/');
  }

  hasTraversal(path: string): boolean {
    const decoded = decodeURIComponent(path);
    return decoded.includes('../') || decoded.includes('/..') || decoded === '..';
  }

  normalize(path: string): string {
    let result = path.replace(/\/+/g, '/');
    if (result !== '/' && result.endsWith('/')) result = result.slice(0, -1);
    return result;
  }

  isWithinRoot(path: string, root: string): boolean {
    const normPath = this.normalize(path);
    const normRoot = this.normalize(root);
    return normPath === normRoot || normPath.startsWith(normRoot + '/');
  }

  validate(path: string): ValidationResult {
    if (!this.isAbsolute(path)) return { valid: false, error: 'Path must be absolute' };
    if (this.hasTraversal(path)) return { valid: false, error: 'Path contains traversal' };
    return { valid: true };
  }
}
