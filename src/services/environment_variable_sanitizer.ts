const DANGEROUS_NAMES = new Set([
  'PATH', 'LD_PRELOAD', 'LD_LIBRARY_PATH', 'DYLD_INSERT_LIBRARIES',
  'DYLD_LIBRARY_PATH', 'IFS', 'BASH_ENV', 'ENV',
]);

export class EnvironmentVariableSanitizer {
  sanitizeName(name: string): string {
    return name.toUpperCase().replace(/[^A-Z0-9_]/g, '_');
  }

  isValidName(name: string): boolean {
    if (!name) return false;
    return /^[A-Za-z_][A-Za-z0-9_]*$/.test(name);
  }

  sanitizeValue(value: string): string {
    return value.replace(/\x00/g, '');
  }

  isDangerousName(name: string): boolean {
    return DANGEROUS_NAMES.has(name.toUpperCase());
  }

  filterSafe(env: Record<string, string>): Record<string, string> {
    const result: Record<string, string> = {};
    for (const [k, v] of Object.entries(env)) {
      if (!this.isDangerousName(k)) result[k] = v;
    }
    return result;
  }
}
