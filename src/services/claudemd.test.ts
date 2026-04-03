/**
 * ClaudeMd 单元测试 (Feature 362)
 *
 * 对应 Claude Code 的 src/utils/claudemd.ts
 * 测试 CLAUDE.md 层次加载与提示词构建。
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { loadClaudeMdChain, buildClaudeMdPrompt } from './claudemd.js';

describe('loadClaudeMdChain', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'claudemd-test-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('returns empty array when no CLAUDE.md files exist', () => {
    const chain = loadClaudeMdChain(tmpDir);
    // may include user-level CLAUDE.md, just check it's an array
    expect(Array.isArray(chain)).toBe(true);
  });

  it('loads CLAUDE.md from project directory', () => {
    fs.writeFileSync(path.join(tmpDir, 'CLAUDE.md'), '# Project Instructions');
    const chain = loadClaudeMdChain(tmpDir);
    const projectEntry = chain.find(e => e.source.includes(tmpDir) && e.type === 'project');
    expect(projectEntry).toBeDefined();
    expect(projectEntry!.content).toContain('# Project Instructions');
  });

  it('loads .claude/CLAUDE.md from project directory', () => {
    const dotClaudeDir = path.join(tmpDir, '.claude');
    fs.mkdirSync(dotClaudeDir);
    fs.writeFileSync(path.join(dotClaudeDir, 'CLAUDE.md'), '# Dot Claude');
    const chain = loadClaudeMdChain(tmpDir);
    const entry = chain.find(e => e.source.includes('.claude') && e.type === 'project');
    expect(entry).toBeDefined();
    expect(entry!.content).toContain('# Dot Claude');
  });

  it('loads CLAUDE.local.md as local type', () => {
    fs.writeFileSync(path.join(tmpDir, 'CLAUDE.local.md'), '# Local');
    const chain = loadClaudeMdChain(tmpDir);
    const localEntry = chain.find(e => e.type === 'local');
    expect(localEntry).toBeDefined();
    expect(localEntry!.content).toBe('# Local');
  });

  it('loads .claude/rules/*.md files as rules type', () => {
    const rulesDir = path.join(tmpDir, '.claude', 'rules');
    fs.mkdirSync(rulesDir, { recursive: true });
    fs.writeFileSync(path.join(rulesDir, 'a-rule.md'), '# Rule A');
    fs.writeFileSync(path.join(rulesDir, 'b-rule.md'), '# Rule B');
    const chain = loadClaudeMdChain(tmpDir);
    const ruleEntries = chain.filter(e => e.type === 'rules');
    expect(ruleEntries.length).toBe(2);
    // should be sorted by filename
    expect(ruleEntries[0].content).toContain('Rule A');
    expect(ruleEntries[1].content).toContain('Rule B');
  });

  it('each entry has content and source', () => {
    fs.writeFileSync(path.join(tmpDir, 'CLAUDE.md'), '# Project');
    const chain = loadClaudeMdChain(tmpDir);
    for (const entry of chain) {
      expect(typeof entry.content).toBe('string');
      expect(typeof entry.source).toBe('string');
      expect(['user', 'project', 'local', 'rules']).toContain(entry.type);
    }
  });
});

describe('buildClaudeMdPrompt', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'claudemd-prompt-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('returns string (empty or with content)', () => {
    const prompt = buildClaudeMdPrompt(tmpDir);
    expect(typeof prompt).toBe('string');
  });

  it('includes file content when CLAUDE.md exists', () => {
    fs.writeFileSync(path.join(tmpDir, 'CLAUDE.md'), '# My Instructions');
    const prompt = buildClaudeMdPrompt(tmpDir);
    expect(prompt).toContain('# My Instructions');
  });

  it('includes source path in prompt', () => {
    fs.writeFileSync(path.join(tmpDir, 'CLAUDE.md'), '# Test');
    const prompt = buildClaudeMdPrompt(tmpDir);
    expect(prompt).toContain('CLAUDE.md');
  });

  it('merges multiple entries', () => {
    fs.writeFileSync(path.join(tmpDir, 'CLAUDE.md'), '# Project');
    fs.writeFileSync(path.join(tmpDir, 'CLAUDE.local.md'), '# Local');
    const prompt = buildClaudeMdPrompt(tmpDir);
    expect(prompt).toContain('# Project');
    expect(prompt).toContain('# Local');
  });
});
