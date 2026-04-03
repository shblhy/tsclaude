import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MemoryFilePathResolver } from './memory_file_path_resolver.js';

describe('MemoryFilePathResolver', () => {
  describe('resolveProjectMemoryDir', () => {
    it('returns .claude/memory under project dir', () => {
      const r = new MemoryFilePathResolver('/home/user');
      const dir = r.resolveProjectMemoryDir('/home/user/myproject');
      assert.equal(dir, '/home/user/myproject/.claude/memory');
    });
  });

  describe('resolveGlobalMemoryDir', () => {
    it('returns global memory dir under home', () => {
      const r = new MemoryFilePathResolver('/home/user');
      const dir = r.resolveGlobalMemoryDir();
      assert.equal(dir, '/home/user/.claude/memory');
    });
  });

  describe('resolveClaudeMdPaths', () => {
    it('includes project CLAUDE.md', () => {
      const r = new MemoryFilePathResolver('/home/user');
      const paths = r.resolveClaudeMdPaths('/home/user/myproject');
      assert.ok(paths.includes('/home/user/myproject/CLAUDE.md'));
    });

    it('includes global CLAUDE.md', () => {
      const r = new MemoryFilePathResolver('/home/user');
      const paths = r.resolveClaudeMdPaths('/home/user/myproject');
      assert.ok(paths.includes('/home/user/CLAUDE.md'));
    });

    it('includes local CLAUDE.local.md', () => {
      const r = new MemoryFilePathResolver('/home/user');
      const paths = r.resolveClaudeMdPaths('/home/user/myproject');
      assert.ok(paths.includes('/home/user/myproject/CLAUDE.local.md'));
    });

    it('includes dot-claude CLAUDE.md', () => {
      const r = new MemoryFilePathResolver('/home/user');
      const paths = r.resolveClaudeMdPaths('/home/user/myproject');
      assert.ok(paths.includes('/home/user/.claude/CLAUDE.md'));
    });
  });

  describe('isMemoryFile', () => {
    it('recognizes .md files in memory dir', () => {
      const r = new MemoryFilePathResolver('/home/user');
      assert.ok(r.isMemoryFile('/home/user/.claude/memory/notes.md'));
    });

    it('rejects non-md files', () => {
      const r = new MemoryFilePathResolver('/home/user');
      assert.ok(!r.isMemoryFile('/home/user/.claude/memory/notes.txt'));
    });

    it('rejects files outside memory dir', () => {
      const r = new MemoryFilePathResolver('/home/user');
      assert.ok(!r.isMemoryFile('/home/user/src/notes.md'));
    });
  });

  describe('resolveMemoryFileName', () => {
    it('appends .md extension', () => {
      const r = new MemoryFilePathResolver('/home/user');
      assert.equal(r.resolveMemoryFileName('notes'), 'notes.md');
    });

    it('does not double .md', () => {
      const r = new MemoryFilePathResolver('/home/user');
      assert.equal(r.resolveMemoryFileName('notes.md'), 'notes.md');
    });
  });

  describe('parseMemoryPath', () => {
    it('parses scope project', () => {
      const r = new MemoryFilePathResolver('/home/user');
      const p = r.parseMemoryPath('/home/user/proj/.claude/memory/notes.md');
      assert.equal(p.scope, 'project');
      assert.equal(p.fileName, 'notes.md');
    });

    it('parses scope global', () => {
      const r = new MemoryFilePathResolver('/home/user');
      const p = r.parseMemoryPath('/home/user/.claude/memory/global.md');
      assert.equal(p.scope, 'global');
    });

    it('parses scope unknown for other paths', () => {
      const r = new MemoryFilePathResolver('/home/user');
      const p = r.parseMemoryPath('/tmp/random.md');
      assert.equal(p.scope, 'unknown');
    });
  });
});
