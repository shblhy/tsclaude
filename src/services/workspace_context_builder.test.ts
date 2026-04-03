/**
 * WorkspaceContextBuilder 测试
 *
 * 对应 Claude Code 的工作区上下文收集逻辑
 * 收集 cwd、git 仓库状态等信息用于系统提示词
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { WorkspaceContextBuilder } from './workspace_context_builder.js';
import * as childProcess from 'node:child_process';

vi.mock('node:child_process');

describe('WorkspaceContextBuilder', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getCwd', () => {
    it('返回当前工作目录', () => {
      const builder = new WorkspaceContextBuilder();
      const cwd = builder.getCwd();
      expect(typeof cwd).toBe('string');
      expect(cwd.length).toBeGreaterThan(0);
    });
  });

  describe('isGitRepo', () => {
    it('git 命令成功返回 true', () => {
      vi.mocked(childProcess.execSync).mockReturnValue(Buffer.from('/some/path/.git'));
      const builder = new WorkspaceContextBuilder();
      expect(builder.isGitRepo()).toBe(true);
    });

    it('git 命令失败返回 false', () => {
      vi.mocked(childProcess.execSync).mockImplementation(() => { throw new Error('not a git repo'); });
      const builder = new WorkspaceContextBuilder();
      expect(builder.isGitRepo()).toBe(false);
    });
  });

  describe('getGitBranch', () => {
    it('返回当前分支名', () => {
      vi.mocked(childProcess.execSync).mockReturnValue(Buffer.from('main\n'));
      const builder = new WorkspaceContextBuilder();
      expect(builder.getGitBranch()).toBe('main');
    });

    it('非 git 仓库返回 null', () => {
      vi.mocked(childProcess.execSync).mockImplementation(() => { throw new Error('not a git repo'); });
      const builder = new WorkspaceContextBuilder();
      expect(builder.getGitBranch()).toBeNull();
    });
  });

  describe('getGitRoot', () => {
    it('返回 git 仓库根目录', () => {
      vi.mocked(childProcess.execSync).mockReturnValue(Buffer.from('/home/user/project\n'));
      const builder = new WorkspaceContextBuilder();
      expect(builder.getGitRoot()).toBe('/home/user/project');
    });

    it('非 git 仓库返回 null', () => {
      vi.mocked(childProcess.execSync).mockImplementation(() => { throw new Error(); });
      const builder = new WorkspaceContextBuilder();
      expect(builder.getGitRoot()).toBeNull();
    });
  });

  describe('build', () => {
    it('在 git 仓库中返回完整上下文', () => {
      vi.mocked(childProcess.execSync).mockImplementation((cmd: any) => {
        const c = String(cmd);
        if (c.includes('rev-parse --git-dir')) return Buffer.from('.git\n');
        if (c.includes('rev-parse --abbrev-ref HEAD')) return Buffer.from('feature/test\n');
        if (c.includes('rev-parse --show-toplevel')) return Buffer.from('/home/user/project\n');
        return Buffer.from('');
      });

      const builder = new WorkspaceContextBuilder('/home/user/project/src');
      const ctx = builder.build();

      expect(ctx.cwd).toBe('/home/user/project/src');
      expect(ctx.isGitRepo).toBe(true);
      expect(ctx.gitBranch).toBe('feature/test');
      expect(ctx.gitRoot).toBe('/home/user/project');
    });

    it('非 git 目录返回基础上下文', () => {
      vi.mocked(childProcess.execSync).mockImplementation(() => { throw new Error(); });
      const builder = new WorkspaceContextBuilder('/tmp/work');
      const ctx = builder.build();

      expect(ctx.cwd).toBe('/tmp/work');
      expect(ctx.isGitRepo).toBe(false);
      expect(ctx.gitBranch).toBeNull();
      expect(ctx.gitRoot).toBeNull();
    });

    it('返回的上下文包含 toPromptString 方法', () => {
      vi.mocked(childProcess.execSync).mockImplementation(() => { throw new Error(); });
      const builder = new WorkspaceContextBuilder('/tmp');
      const ctx = builder.build();
      expect(typeof ctx.toPromptString).toBe('function');
    });

    it('toPromptString 包含 cwd 信息', () => {
      vi.mocked(childProcess.execSync).mockImplementation(() => { throw new Error(); });
      const builder = new WorkspaceContextBuilder('/tmp/myproject');
      const ctx = builder.build();
      expect(ctx.toPromptString()).toContain('/tmp/myproject');
    });

    it('toPromptString 在 git 仓库中包含分支信息', () => {
      vi.mocked(childProcess.execSync).mockImplementation((cmd: any) => {
        const c = String(cmd);
        if (c.includes('rev-parse --git-dir')) return Buffer.from('.git\n');
        if (c.includes('rev-parse --abbrev-ref HEAD')) return Buffer.from('main\n');
        if (c.includes('rev-parse --show-toplevel')) return Buffer.from('/proj\n');
        return Buffer.from('');
      });
      const builder = new WorkspaceContextBuilder('/proj');
      const ctx = builder.build();
      expect(ctx.toPromptString()).toContain('main');
    });
  });
});
