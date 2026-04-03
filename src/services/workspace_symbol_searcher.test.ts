import { describe, it, expect } from 'vitest';
import { WorkspaceSymbolSearcher, type Symbol } from './workspace_symbol_searcher';

describe('WorkspaceSymbolSearcher', () => {
  const symbols: Symbol[] = [
    { name: 'UserService', kind: 'class', file: 'src/services/user.ts', line: 10 },
    { name: 'getUserById', kind: 'function', file: 'src/services/user.ts', line: 25 },
    { name: 'UserRepository', kind: 'class', file: 'src/repos/user_repo.ts', line: 5 },
    { name: 'createUser', kind: 'function', file: 'src/services/user.ts', line: 40 },
    { name: 'ProductService', kind: 'class', file: 'src/services/product.ts', line: 8 },
    { name: 'IUserRepository', kind: 'interface', file: 'src/interfaces/user.ts', line: 1 },
  ];

  it('searches symbols by exact name match', () => {
    const searcher = new WorkspaceSymbolSearcher(symbols);
    const results = searcher.search('UserService');
    expect(results).toHaveLength(1);
    expect(results[0].name).toBe('UserService');
  });

  it('searches symbols by prefix match', () => {
    const searcher = new WorkspaceSymbolSearcher(symbols);
    const results = searcher.search('User');
    expect(results.length).toBeGreaterThanOrEqual(3);
    expect(results.every(r => r.name.startsWith('User') || r.name.includes('User'))).toBe(true);
  });

  it('is case-insensitive', () => {
    const searcher = new WorkspaceSymbolSearcher(symbols);
    const results = searcher.search('userservice');
    expect(results.some(r => r.name === 'UserService')).toBe(true);
  });

  it('filters by symbol kind', () => {
    const searcher = new WorkspaceSymbolSearcher(symbols);
    const classes = searcher.search('', { kind: 'class' });
    expect(classes.every(r => r.kind === 'class')).toBe(true);
    expect(classes).toHaveLength(3);
  });

  it('filters by file path', () => {
    const searcher = new WorkspaceSymbolSearcher(symbols);
    const results = searcher.search('', { file: 'src/services/user.ts' });
    expect(results.every(r => r.file === 'src/services/user.ts')).toBe(true);
    expect(results).toHaveLength(3);
  });

  it('limits result count', () => {
    const searcher = new WorkspaceSymbolSearcher(symbols);
    const results = searcher.search('', { limit: 2 });
    expect(results).toHaveLength(2);
  });

  it('returns empty array when no symbols match', () => {
    const searcher = new WorkspaceSymbolSearcher(symbols);
    expect(searcher.search('XyzNotFound')).toHaveLength(0);
  });

  it('returns total symbol count', () => {
    const searcher = new WorkspaceSymbolSearcher(symbols);
    expect(searcher.totalCount).toBe(6);
  });

  it('combines query and kind filter', () => {
    const searcher = new WorkspaceSymbolSearcher(symbols);
    const results = searcher.search('User', { kind: 'class' });
    expect(results.every(r => r.kind === 'class')).toBe(true);
    expect(results.some(r => r.name.includes('User'))).toBe(true);
  });
});
