export type SymbolKind = 'function' | 'class' | 'method' | 'variable' | 'interface' | 'type';

export interface LspSymbol {
  kind: SymbolKind;
  name: string;
  file: string;
  line: number;
  column?: number;
}

const VALID_KINDS: SymbolKind[] = ['function', 'class', 'method', 'variable', 'interface', 'type'];

export class LspSymbolResolver {
  private symbols = new Map<string, LspSymbol>();

  parseSymbol(input: string): LspSymbol | null {
    const parts = input.split(':');
    if (parts.length < 4) return null;
    const [kind, name, file, lineStr] = parts;
    if (!this.isSymbolKind(kind)) return null;
    const line = parseInt(lineStr, 10);
    if (isNaN(line)) return null;
    return { kind: kind as SymbolKind, name, file, line };
  }

  formatLocation(file: string, line: number, column?: number): string {
    if (column !== undefined) return `${file}:${line}:${column}`;
    return `${file}:${line}`;
  }

  isSymbolKind(kind: string): kind is SymbolKind {
    return (VALID_KINDS as string[]).includes(kind);
  }

  extractSymbolsFromText(text: string): LspSymbol[] {
    const syms: LspSymbol[] = [];
    const lines = text.split('\n');
    lines.forEach((line, idx) => {
      const fnMatch = line.match(/function\s+(\w+)\s*\(/);
      if (fnMatch) syms.push({ kind: 'function', name: fnMatch[1], file: '', line: idx + 1 });
      const clsMatch = line.match(/class\s+(\w+)/);
      if (clsMatch) syms.push({ kind: 'class', name: clsMatch[1], file: '', line: idx + 1 });
    });
    return syms;
  }

  register(sym: LspSymbol): void {
    this.symbols.set(sym.name, sym);
  }

  resolveReference(name: string): LspSymbol | null {
    return this.symbols.get(name) ?? null;
  }

  getStats(): { total: number; functions: number; classes: number; methods: number } {
    const all = Array.from(this.symbols.values());
    return {
      total: all.length,
      functions: all.filter(s => s.kind === 'function').length,
      classes: all.filter(s => s.kind === 'class').length,
      methods: all.filter(s => s.kind === 'method').length,
    };
  }
}
