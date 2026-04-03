const INCLUDE_RE = /^@include\s+(.+)$/mg;

export class ClaudeMdIncludeProcessor {
  hasIncludes(text: string): boolean {
    return INCLUDE_RE.test(text);
  }

  extractIncludes(text: string): string[] {
    const paths: string[] = [];
    let m: RegExpExecArray | null;
    const re = new RegExp(INCLUDE_RE.source, INCLUDE_RE.flags);
    while ((m = re.exec(text)) !== null) {
      paths.push(m[1].trim());
    }
    return paths;
  }

  replaceInclude(text: string, includePath: string, content: string): string {
    const escaped = includePath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return text.replace(new RegExp(`^@include\\s+${escaped}$`, 'm'), content);
  }

  isRelativePath(path: string): boolean {
    return path.startsWith('./') || path.startsWith('../');
  }

  stripIncludes(text: string): string {
    return text.replace(new RegExp(INCLUDE_RE.source, INCLUDE_RE.flags), '').replace(/\n\n+/g, '\n').trim();
  }
}
