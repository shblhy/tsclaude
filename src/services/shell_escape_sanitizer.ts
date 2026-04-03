export class ShellEscapeSanitizer {
  escapeArg(arg: string): string {
    if (!arg) return "''";
    // Single-quote the argument, escaping embedded single quotes
    // by ending the quoted string, adding escaped quote, and reopening
    return "'" + arg.replace(/'/g, "'\"'\"'") + "'";
  }

  escapeArgs(args: string[]): string {
    if (args.length === 0) return "";
    return args.map(a => this.escapeArg(a)).join(" ");
  }

  containsDangerousPatterns(command: string): boolean {
    if (!command) return false;
    // Command substitution
    if (/\$\(/.test(command)) return true;
    // Backtick substitution
    if (/`/.test(command)) return true;
    // Pipe
    if (/\|/.test(command)) return true;
    // Semicolon chaining
    if (/;/.test(command)) return true;
    // Double ampersand
    if (/&&/.test(command)) return true;
    // Output redirection
    if (/>/.test(command)) return true;
    return false;
  }

  sanitizeFilePath(path: string): string {
    return path
      .trim()
      .replace(/\x00/g, "")
      .replace(/\/+/g, "/");
  }

  isPathTraversal(path: string): boolean {
    const decoded = decodeURIComponent(path.replace(/%(?![0-9a-fA-F]{2})/g, "%25"));
    return /\.\.(?:\/|\\|$)/.test(decoded) || /\.\.(?:%2f|%5c)/i.test(path);
  }
}
