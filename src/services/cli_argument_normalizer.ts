export class CliArgumentNormalizer {
  normalizeFlags(args: string[]): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (arg.startsWith('--no-')) {
        result[arg.slice(5)] = false;
      } else if (arg.startsWith('--')) {
        const key = arg.slice(2);
        const next = args[i + 1];
        if (next && !next.startsWith('-')) {
          result[key] = next;
          i++;
        } else {
          result[key] = true;
        }
      }
    }
    return result;
  }

  splitCommand(input: string): { command: string; args: string } {
    const trimmed = input.trim();
    if (!trimmed.startsWith('/')) return { command: '', args: trimmed };
    const spaceIdx = trimmed.indexOf(' ');
    if (spaceIdx < 0) return { command: trimmed, args: '' };
    return { command: trimmed.slice(0, spaceIdx), args: trimmed.slice(spaceIdx + 1).trim() };
  }

  parseKeyValue(input: string): { key: string; value: string } | null {
    const idx = input.indexOf('=');
    if (idx < 0) return null;
    return { key: input.slice(0, idx), value: input.slice(idx + 1) };
  }

  isHelpFlag(flag: string): boolean {
    return flag === '--help' || flag === '-h';
  }
}
