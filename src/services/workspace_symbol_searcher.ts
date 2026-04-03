/**
 * WorkspaceSymbolSearcher - 工作区符号快速搜索
 * 在工作区已注册的符号表中进行名称/类型/文件过滤查询，
 * 对应 Claude Code workspace_symbol_index 的符号检索功能
 */

export type SymbolKind = 'class' | 'function' | 'interface' | 'variable' | 'type' | 'enum' | 'method';

export interface Symbol {
  name: string;
  kind: SymbolKind;
  file: string;
  line: number;
}

export interface SearchOptions {
  kind?: SymbolKind;
  file?: string;
  limit?: number;
}

export class WorkspaceSymbolSearcher {
  private readonly symbols: Symbol[];

  constructor(symbols: Symbol[]) {
    this.symbols = symbols;
  }

  /**
   * 搜索符号，支持名称前缀/子串匹配 + kind/file 过滤
   */
  search(query: string, options: SearchOptions = {}): Symbol[] {
    const lowerQuery = query.toLowerCase();
    let results = this.symbols.filter(sym => {
      // 名称过滤
      if (lowerQuery && !sym.name.toLowerCase().includes(lowerQuery)) return false;
      // kind 过滤
      if (options.kind && sym.kind !== options.kind) return false;
      // file 过滤
      if (options.file && sym.file !== options.file) return false;
      return true;
    });

    if (options.limit !== undefined && options.limit > 0) {
      results = results.slice(0, options.limit);
    }

    return results;
  }

  /**
   * 工作区中注册的符号总数
   */
  get totalCount(): number {
    return this.symbols.length;
  }
}
