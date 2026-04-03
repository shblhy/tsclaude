/**
 * TDD: WorkspaceManager 测试
 *
 * 覆盖：
 * - getPrimaryCwd 返回主工作目录
 * - getAdditionalDirs 初始为空
 * - getAllDirs 包含主目录和额外目录
 * - addDir 成功添加新目录
 * - addDir 重复添加返回 already_added
 * - addDir 子路径返回 already_in_workspace
 * - addDir 主 cwd 本身返回 already_in_workspace
 * - removeDir 成功删除已添加目录
 * - removeDir 不存在的目录返回 false
 * - isInWorkspace 主目录内路径返回 true
 * - isInWorkspace 额外目录内路径返回 true
 * - isInWorkspace 不在工作空间内路径返回 false
 * - reset 清除所有额外目录
 * - getAdditionalDirs 返回副本不影响内部状态
 * - formatSummary 包含主目录信息
 * - validateDirectory 空路径返回 empty_path
 * - validateDirectory 不存在路径返回 not_found
 * - validateDirectory 文件（非目录）返回 not_a_directory
 * - validateDirectory 有效目录返回绝对路径
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { WorkspaceManager, validateDirectory } from './workspace_manager';

let tmpDir: string;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wm-test-'));
});

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

describe('WorkspaceManager basics', () => {
  it('getPrimaryCwd returns resolved primary cwd', () => {
    const wm = new WorkspaceManager(tmpDir);
    expect(wm.getPrimaryCwd()).toBe(path.resolve(tmpDir));
  });

  it('getAdditionalDirs is initially empty', () => {
    const wm = new WorkspaceManager(tmpDir);
    expect(wm.getAdditionalDirs()).toEqual([]);
  });

  it('getAllDirs initially contains only primary cwd', () => {
    const wm = new WorkspaceManager(tmpDir);
    expect(wm.getAllDirs()).toEqual([path.resolve(tmpDir)]);
  });
});

describe('WorkspaceManager.addDir', () => {
  it('successfully adds a new directory', () => {
    const newDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wm-add-'));
    try {
      const wm = new WorkspaceManager(tmpDir);
      const result = wm.addDir(newDir);
      expect(result.success).toBe(true);
      expect(wm.getAdditionalDirs()).toContain(path.resolve(newDir));
    } finally {
      fs.rmSync(newDir, { recursive: true, force: true });
    }
  });

  it('returns already_added for duplicate dir', () => {
    const newDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wm-dup-'));
    try {
      const wm = new WorkspaceManager(tmpDir);
      wm.addDir(newDir);
      const result = wm.addDir(newDir);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.reason).toBe('already_added');
      }
    } finally {
      fs.rmSync(newDir, { recursive: true, force: true });
    }
  });

  it('returns already_in_workspace for sub-path of primary cwd', () => {
    const subDir = path.join(tmpDir, 'sub');
    fs.mkdirSync(subDir);
    const wm = new WorkspaceManager(tmpDir);
    const result = wm.addDir(subDir);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.reason).toBe('already_in_workspace');
    }
  });

  it('returns already_in_workspace for primary cwd itself', () => {
    const wm = new WorkspaceManager(tmpDir);
    const result = wm.addDir(tmpDir);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.reason).toBe('already_in_workspace');
    }
  });
});

describe('WorkspaceManager.removeDir', () => {
  it('removes an added dir and returns true', () => {
    const newDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wm-rm-'));
    try {
      const wm = new WorkspaceManager(tmpDir);
      wm.addDir(newDir);
      const result = wm.removeDir(newDir);
      expect(result).toBe(true);
      expect(wm.getAdditionalDirs()).not.toContain(path.resolve(newDir));
    } finally {
      fs.rmSync(newDir, { recursive: true, force: true });
    }
  });

  it('returns false for non-existent additional dir', () => {
    const wm = new WorkspaceManager(tmpDir);
    const result = wm.removeDir('/nonexistent/path/xyz');
    expect(result).toBe(false);
  });
});

describe('WorkspaceManager.isInWorkspace', () => {
  it('path inside primary cwd is in workspace', () => {
    const wm = new WorkspaceManager(tmpDir);
    const subPath = path.join(tmpDir, 'file.txt');
    expect(wm.isInWorkspace(subPath)).toBe(true);
  });

  it('primary cwd itself is in workspace', () => {
    const wm = new WorkspaceManager(tmpDir);
    expect(wm.isInWorkspace(tmpDir)).toBe(true);
  });

  it('path inside additional dir is in workspace', () => {
    const newDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wm-ws-'));
    try {
      const wm = new WorkspaceManager(tmpDir);
      wm.addDir(newDir);
      const subPath = path.join(newDir, 'nested', 'file.ts');
      expect(wm.isInWorkspace(subPath)).toBe(true);
    } finally {
      fs.rmSync(newDir, { recursive: true, force: true });
    }
  });

  it('path outside workspace returns false', () => {
    const wm = new WorkspaceManager(tmpDir);
    expect(wm.isInWorkspace('/completely/different/path')).toBe(false);
  });
});

describe('WorkspaceManager.reset', () => {
  it('clears all additional dirs', () => {
    const newDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wm-reset-'));
    try {
      const wm = new WorkspaceManager(tmpDir);
      wm.addDir(newDir);
      wm.reset();
      expect(wm.getAdditionalDirs()).toEqual([]);
    } finally {
      fs.rmSync(newDir, { recursive: true, force: true });
    }
  });

  it('primary cwd still accessible after reset', () => {
    const wm = new WorkspaceManager(tmpDir);
    wm.reset();
    expect(wm.getPrimaryCwd()).toBe(path.resolve(tmpDir));
  });
});

describe('WorkspaceManager.getAdditionalDirs copy isolation', () => {
  it('mutation of returned array does not affect internal state', () => {
    const newDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wm-iso-'));
    try {
      const wm = new WorkspaceManager(tmpDir);
      wm.addDir(newDir);
      const dirs = wm.getAdditionalDirs();
      dirs.push('/fake/path');
      expect(wm.getAdditionalDirs().length).toBe(1);
    } finally {
      fs.rmSync(newDir, { recursive: true, force: true });
    }
  });
});

describe('WorkspaceManager.formatSummary', () => {
  it('includes primary cwd in summary', () => {
    const wm = new WorkspaceManager(tmpDir);
    const summary = wm.formatSummary();
    expect(summary).toContain(path.resolve(tmpDir));
  });

  it('shows count of directories', () => {
    const wm = new WorkspaceManager(tmpDir);
    const summary = wm.formatSummary();
    expect(summary).toContain('1');
  });
});

describe('validateDirectory', () => {
  it('returns empty_path for blank input', () => {
    const result = validateDirectory('   ');
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.reason).toBe('empty_path');
  });

  it('returns not_found for non-existent path', () => {
    const result = validateDirectory('/nonexistent/path/xyz123');
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.reason).toBe('not_found');
  });

  it('returns not_a_directory for a file path', () => {
    const filePath = path.join(tmpDir, 'file.txt');
    fs.writeFileSync(filePath, 'content');
    const result = validateDirectory(filePath);
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.reason).toBe('not_a_directory');
  });

  it('returns valid with absolutePath for a real directory', () => {
    const result = validateDirectory(tmpDir);
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.absolutePath).toBe(path.resolve(tmpDir));
    }
  });
});
