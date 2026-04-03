/**
 * TDD 测试：WorkspaceSymbolIndex
 *
 * 对应 Claude Code 的工作区代码导航能力：
 * 为代码文件中的符号（函数、类、变量）建立索引，支持快速搜索
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { WorkspaceSymbolIndex, SymbolKind, type SymbolEntry } from './workspace_symbol_index.js';

describe('WorkspaceSymbolIndex', () => {
  // ── indexFile / search ───────────────────────────────────────────────────────

  it('indexFile adds symbols that are then searchable', () => {
    const index = new WorkspaceSymbolIndex();
    index.indexFile('src/auth.ts', [
      { name: 'AuthManager', kind: SymbolKind.Class, line: 10 },
      { name: 'login', kind: SymbolKind.Function, line: 20 },
    ]);
    const results = index.search('AuthManager');
    assert.equal(results.length, 1);
    assert.equal(results[0].name, 'AuthManager');
  });

  it('search returns empty array when no match', () => {
    const index = new WorkspaceSymbolIndex();
    assert.deepEqual(index.search('NoSuchSymbol'), []);
  });

  it('search is case-insensitive', () => {
    const index = new WorkspaceSymbolIndex();
    index.indexFile('src/util.ts', [
      { name: 'formatDate', kind: SymbolKind.Function, line: 5 },
    ]);
    const results = index.search('FORMATDATE');
    assert.equal(results.length, 1);
  });

  it('search by partial name prefix', () => {
    const index = new WorkspaceSymbolIndex();
    index.indexFile('src/model.ts', [
      { name: 'UserModel', kind: SymbolKind.Class, line: 1 },
      { name: 'UserService', kind: SymbolKind.Class, line: 50 },
      { name: 'ProductModel', kind: SymbolKind.Class, line: 100 },
    ]);
    const results = index.search('User');
    assert.equal(results.length, 2);
  });

  // ── filterByKind ─────────────────────────────────────────────────────────────

  it('filterByKind narrows results to matching kind', () => {
    const index = new WorkspaceSymbolIndex();
    index.indexFile('src/api.ts', [
      { name: 'ApiClient', kind: SymbolKind.Class, line: 1 },
      { name: 'fetch', kind: SymbolKind.Function, line: 10 },
      { name: 'API_URL', kind: SymbolKind.Constant, line: 20 },
    ]);
    const fns = index.filterByKind(SymbolKind.Function);
    assert.equal(fns.length, 1);
    assert.equal(fns[0].name, 'fetch');
  });

  // ── getFileSymbols ────────────────────────────────────────────────────────────

  it('getFileSymbols returns symbols for a specific file', () => {
    const index = new WorkspaceSymbolIndex();
    index.indexFile('src/a.ts', [{ name: 'funcA', kind: SymbolKind.Function, line: 1 }]);
    index.indexFile('src/b.ts', [{ name: 'funcB', kind: SymbolKind.Function, line: 1 }]);
    const syms = index.getFileSymbols('src/a.ts');
    assert.equal(syms.length, 1);
    assert.equal(syms[0].name, 'funcA');
  });

  it('getFileSymbols returns empty for unindexed file', () => {
    const index = new WorkspaceSymbolIndex();
    assert.deepEqual(index.getFileSymbols('src/missing.ts'), []);
  });

  // ── removeFile ───────────────────────────────────────────────────────────────

  it('removeFile removes all symbols for a file', () => {
    const index = new WorkspaceSymbolIndex();
    index.indexFile('src/temp.ts', [{ name: 'tempFn', kind: SymbolKind.Function, line: 1 }]);
    index.removeFile('src/temp.ts');
    assert.deepEqual(index.search('tempFn'), []);
  });

  // ── stats ────────────────────────────────────────────────────────────────────

  it('stats returns file count and symbol count', () => {
    const index = new WorkspaceSymbolIndex();
    index.indexFile('src/x.ts', [
      { name: 'A', kind: SymbolKind.Class, line: 1 },
      { name: 'B', kind: SymbolKind.Function, line: 5 },
    ]);
    index.indexFile('src/y.ts', [
      { name: 'C', kind: SymbolKind.Constant, line: 1 },
    ]);
    const stats = index.stats();
    assert.equal(stats.fileCount, 2);
    assert.equal(stats.symbolCount, 3);
  });
});
