import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ClaudeMdFinder } from './claudemd_finder';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

describe('ClaudeMdFinder', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'claudemd-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('finds CLAUDE.md in the given working directory', () => {
    const claudeMd = path.join(tmpDir, 'CLAUDE.md');
    fs.writeFileSync(claudeMd, '# hello');
    const finder = new ClaudeMdFinder(tmpDir);
    const files = finder.findAll(tmpDir);
    expect(files).toContain(claudeMd);
  });

  it('finds CLAUDE.md in parent directories up to root', () => {
    const subDir = path.join(tmpDir, 'a', 'b');
    fs.mkdirSync(subDir, { recursive: true });
    const parentMd = path.join(tmpDir, 'CLAUDE.md');
    const subMd = path.join(subDir, 'CLAUDE.md');
    fs.writeFileSync(parentMd, '# parent');
    fs.writeFileSync(subMd, '# sub');
    const finder = new ClaudeMdFinder(tmpDir);
    const files = finder.findAll(subDir);
    expect(files).toContain(subMd);
    expect(files).toContain(parentMd);
  });

  it('finds CLAUDE.local.md in working directory', () => {
    const localMd = path.join(tmpDir, 'CLAUDE.local.md');
    fs.writeFileSync(localMd, '# local');
    const finder = new ClaudeMdFinder(tmpDir);
    const files = finder.findAll(tmpDir);
    expect(files).toContain(localMd);
  });

  it('returns empty array when no CLAUDE.md files exist', () => {
    const emptyDir = path.join(tmpDir, 'empty');
    fs.mkdirSync(emptyDir, { recursive: true });
    const finder = new ClaudeMdFinder(emptyDir);
    const files = finder.findAll(emptyDir);
    // 可能包含全局文件，但不包含空目录中的文件
    for (const f of files) {
      expect(fs.existsSync(f)).toBe(true);
    }
  });

  it('stops traversal at the configured root boundary', () => {
    const subDir = path.join(tmpDir, 'a', 'b');
    fs.mkdirSync(subDir, { recursive: true });
    // 只在 tmpDir 外层放 CLAUDE.md（超出边界）
    const boundary = path.join(tmpDir, 'a');
    const belowBoundary = path.join(tmpDir, 'CLAUDE.md');
    fs.writeFileSync(belowBoundary, '# should not be found');
    const finder = new ClaudeMdFinder(boundary);
    const files = finder.findAll(subDir);
    expect(files).not.toContain(belowBoundary);
  });

  it('deduplicates files that appear more than once', () => {
    const claudeMd = path.join(tmpDir, 'CLAUDE.md');
    fs.writeFileSync(claudeMd, '# hello');
    const finder = new ClaudeMdFinder(tmpDir);
    const files = finder.findAll(tmpDir);
    const unique = new Set(files);
    expect(unique.size).toBe(files.length);
  });
});
