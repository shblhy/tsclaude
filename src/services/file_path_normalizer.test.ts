/**
 * TDD: FilePathNormalizer - 文件路径规范化器
 *
 * 对应 Claude Code 的 path_validator.ts + sanitize_path.ts：
 * - 展开 ~ 为 home 目录
 * - 规范化 ./ ../ 相对路径为绝对路径
 * - 验证路径是否在工作区边界内（防止目录遍历）
 * - 跨平台路径分隔符统一
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { FilePathNormalizer } from './file_path_normalizer.js';

describe('FilePathNormalizer', () => {
  const workspaceRoot = '/workspace/project';
  const normalizer = new FilePathNormalizer({ workspaceRoot });

  describe('normalize', () => {
    it('normalizes absolute path by resolving ..', () => {
      const result = normalizer.normalize('/workspace/project/src/../lib/util.ts');
      assert.equal(result, '/workspace/project/lib/util.ts');
    });

    it('resolves relative path relative to workspace', () => {
      const result = normalizer.normalize('src/index.ts');
      assert.equal(result, '/workspace/project/src/index.ts');
    });

    it('resolves ./ prefix', () => {
      const result = normalizer.normalize('./src/main.ts');
      assert.equal(result, '/workspace/project/src/main.ts');
    });

    it('normalizes multiple consecutive slashes', () => {
      const result = normalizer.normalize('/workspace/project//src//util.ts');
      assert.equal(result, '/workspace/project/src/util.ts');
    });

    it('returns absolute path unchanged if already normalized', () => {
      const result = normalizer.normalize('/workspace/project/README.md');
      assert.equal(result, '/workspace/project/README.md');
    });
  });

  describe('isWithinWorkspace', () => {
    it('returns true for path inside workspace', () => {
      assert.equal(normalizer.isWithinWorkspace('/workspace/project/src/index.ts'), true);
    });

    it('returns true for workspace root itself', () => {
      assert.equal(normalizer.isWithinWorkspace('/workspace/project'), true);
    });

    it('returns false for path outside workspace', () => {
      assert.equal(normalizer.isWithinWorkspace('/etc/passwd'), false);
    });

    it('returns false for path traversal attempt', () => {
      assert.equal(normalizer.isWithinWorkspace('/workspace/project/../../etc/shadow'), false);
    });
  });

  describe('safeNormalize', () => {
    it('returns normalized path for safe input', () => {
      const result = normalizer.safeNormalize('src/utils.ts');
      assert.equal(result, '/workspace/project/src/utils.ts');
    });

    it('returns null for path outside workspace', () => {
      const result = normalizer.safeNormalize('../../etc/passwd');
      assert.equal(result, null);
    });

    it('returns null for absolute path outside workspace', () => {
      const result = normalizer.safeNormalize('/tmp/evil.sh');
      assert.equal(result, null);
    });
  });

  describe('relative', () => {
    it('returns relative path from workspace root', () => {
      const rel = normalizer.relative('/workspace/project/src/main.ts');
      assert.equal(rel, 'src/main.ts');
    });

    it('returns relative path for nested dir', () => {
      const rel = normalizer.relative('/workspace/project/a/b/c.ts');
      assert.equal(rel, path.join('a', 'b', 'c.ts'));
    });
  });

  describe('static helpers', () => {
    it('isTildePath detects ~ prefix', () => {
      assert.equal(FilePathNormalizer.isTildePath('~/projects/foo'), true);
      assert.equal(FilePathNormalizer.isTildePath('/absolute/path'), false);
    });

    it('hasTraversalAttempt detects ../..', () => {
      assert.equal(FilePathNormalizer.hasTraversalAttempt('../../etc/passwd'), true);
      assert.equal(FilePathNormalizer.hasTraversalAttempt('src/utils.ts'), false);
    });
  });
});
