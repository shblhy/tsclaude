import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { MemoryFileLoader, type MemoryFile } from './memory_file_loader';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

describe('MemoryFileLoader', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mem-loader-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('loads all .md files from a memory directory', () => {
    fs.writeFileSync(path.join(tmpDir, 'notes.md'), '# Notes\nsome content');
    fs.writeFileSync(path.join(tmpDir, 'prefs.md'), '# Prefs\nother content');
    const loader = new MemoryFileLoader();
    const files = loader.loadDirectory(tmpDir);
    expect(files).toHaveLength(2);
    const names = files.map(f => f.name);
    expect(names).toContain('notes.md');
    expect(names).toContain('prefs.md');
  });

  it('returns file name and content', () => {
    fs.writeFileSync(path.join(tmpDir, 'mem.md'), '# Memory\nhello');
    const loader = new MemoryFileLoader();
    const [file] = loader.loadDirectory(tmpDir);
    expect(file.name).toBe('mem.md');
    expect(file.content).toContain('hello');
  });

  it('ignores non-.md files', () => {
    fs.writeFileSync(path.join(tmpDir, 'file.txt'), 'plain text');
    fs.writeFileSync(path.join(tmpDir, 'data.json'), '{}');
    const loader = new MemoryFileLoader();
    const files = loader.loadDirectory(tmpDir);
    expect(files).toHaveLength(0);
  });

  it('returns empty array for missing directory', () => {
    const loader = new MemoryFileLoader();
    const files = loader.loadDirectory('/nonexistent/path/xyz');
    expect(files).toEqual([]);
  });

  it('combines content from multiple memory directories', () => {
    const dirA = path.join(tmpDir, 'global');
    const dirB = path.join(tmpDir, 'project');
    fs.mkdirSync(dirA); fs.mkdirSync(dirB);
    fs.writeFileSync(path.join(dirA, 'global.md'), '# Global');
    fs.writeFileSync(path.join(dirB, 'project.md'), '# Project');
    const loader = new MemoryFileLoader();
    const combined = loader.combineContent([dirA, dirB]);
    expect(combined).toContain('# Global');
    expect(combined).toContain('# Project');
  });

  it('includes source path header in combined output', () => {
    fs.writeFileSync(path.join(tmpDir, 'mem.md'), '# content');
    const loader = new MemoryFileLoader();
    const combined = loader.combineContent([tmpDir]);
    expect(combined).toContain('mem.md');
  });

  it('handles empty directory gracefully in combine', () => {
    const emptyDir = path.join(tmpDir, 'empty');
    fs.mkdirSync(emptyDir);
    const loader = new MemoryFileLoader();
    const combined = loader.combineContent([emptyDir]);
    expect(combined).toBe('');
  });

  it('returns totalFiles count', () => {
    fs.writeFileSync(path.join(tmpDir, 'a.md'), 'a');
    fs.writeFileSync(path.join(tmpDir, 'b.md'), 'b');
    const loader = new MemoryFileLoader();
    const files = loader.loadDirectory(tmpDir);
    expect(files).toHaveLength(2);
    expect(loader.totalFiles).toBe(2);
  });
});
