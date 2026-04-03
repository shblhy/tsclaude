/**
 * WorkspaceSymbolIndex
 *
 * 对应 Claude Code 工作区代码导航能力的符号索引层。
 * 为代码文件中的函数、类、常量等符号建立内存索引，
 * 支持前缀搜索和按类型过滤。
 */

export enum SymbolKind {
  Class = 'class',
  Function = 'function',
  Constant = 'constant',
  Variable = 'variable',
  Interface = 'interface',
  Type = 'type',
  Enum = 'enum',
}

export interface SymbolEntry {
  name: string;
  kind: SymbolKind;
  line: number;
  filePath?: string;
}

export class WorkspaceSymbolIndex {
  /** filePath -> symbols */
  private readonly files = new Map<string, SymbolEntry[]>();

  /** 为文件建立符号索引 */
  indexFile(filePath: string, symbols: SymbolEntry[]): void {
    this.files.set(
      filePath,
      symbols.map((s) => ({ ...s, filePath })),
    );
  }

  /** 移除文件的符号索引 */
  removeFile(filePath: string): void {
    this.files.delete(filePath);
  }

  /**
   * 按名称（大小写不敏感前缀匹配）搜索符号
   */
  search(query: string): SymbolEntry[] {
    const q = query.toLowerCase();
    const results: SymbolEntry[] = [];
    for (const symbols of this.files.values()) {
      for (const sym of symbols) {
        if (sym.name.toLowerCase().includes(q)) {
          results.push(sym);
        }
      }
    }
    return results;
  }

  /** 按 SymbolKind 过滤所有已索引符号 */
  filterByKind(kind: SymbolKind): SymbolEntry[] {
    const results: SymbolEntry[] = [];
    for (const symbols of this.files.values()) {
      for (const sym of symbols) {
        if (sym.kind === kind) results.push(sym);
      }
    }
    return results;
  }

  /** 获取指定文件的所有符号 */
  getFileSymbols(filePath: string): SymbolEntry[] {
    return [...(this.files.get(filePath) ?? [])];
  }

  stats(): { fileCount: number; symbolCount: number } {
    let symbolCount = 0;
    for (const syms of this.files.values()) {
      symbolCount += syms.length;
    }
    return { fileCount: this.files.size, symbolCount };
  }
}
