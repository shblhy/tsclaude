/**
 * TDD: WorkspaceChangeMonitor - 工作区文件变更监控测试
 *
 * 对应 Claude Code 中监控工作区文件变更的逻辑：
 * - 跟踪被 Claude 修改的文件
 * - 检测外部修改（非 Claude 操作）
 * - 生成变更摘要
 * - 清理过期条目
 *
 * 运行: npx tsx --test src/services/workspace_change_monitor.test.ts
 */

import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import { WorkspaceChangeMonitor } from './workspace_change_monitor.js';

describe('WorkspaceChangeMonitor', () => {
  let monitor: WorkspaceChangeMonitor;

  beforeEach(() => {
    monitor = new WorkspaceChangeMonitor();
  });

  describe('recordChange', () => {
    it('should record a file change', () => {
      monitor.recordChange('/tmp/a.ts', 'write', 'claude');
      assert.equal(monitor.getChanges().length, 1);
    });

    it('should record change with correct metadata', () => {
      monitor.recordChange('/tmp/b.ts', 'edit', 'claude');
      const changes = monitor.getChanges();
      assert.equal(changes[0].path, '/tmp/b.ts');
      assert.equal(changes[0].operation, 'edit');
      assert.equal(changes[0].source, 'claude');
    });

    it('should set timestamp on change record', () => {
      monitor.recordChange('/tmp/c.ts', 'delete', 'external');
      const change = monitor.getChanges()[0];
      assert.ok(change.timestamp instanceof Date);
    });

    it('should record multiple changes to same file', () => {
      monitor.recordChange('/tmp/a.ts', 'write', 'claude');
      monitor.recordChange('/tmp/a.ts', 'edit', 'claude');
      assert.equal(monitor.getChanges().length, 2);
    });
  });

  describe('getChanges', () => {
    it('should return empty initially', () => {
      assert.equal(monitor.getChanges().length, 0);
    });

    it('should return changes in recording order', () => {
      monitor.recordChange('/a.ts', 'write', 'claude');
      monitor.recordChange('/b.ts', 'edit', 'claude');
      const changes = monitor.getChanges();
      assert.equal(changes[0].path, '/a.ts');
      assert.equal(changes[1].path, '/b.ts');
    });
  });

  describe('getChangedFiles', () => {
    it('should return unique list of changed file paths', () => {
      monitor.recordChange('/a.ts', 'write', 'claude');
      monitor.recordChange('/a.ts', 'edit', 'claude');
      monitor.recordChange('/b.ts', 'write', 'claude');
      const files = monitor.getChangedFiles();
      assert.equal(files.length, 2);
      assert.ok(files.includes('/a.ts'));
      assert.ok(files.includes('/b.ts'));
    });
  });

  describe('getExternalChanges', () => {
    it('should return only external source changes', () => {
      monitor.recordChange('/a.ts', 'write', 'claude');
      monitor.recordChange('/b.ts', 'write', 'external');
      const external = monitor.getExternalChanges();
      assert.equal(external.length, 1);
      assert.equal(external[0].path, '/b.ts');
    });

    it('should return empty if no external changes', () => {
      monitor.recordChange('/a.ts', 'write', 'claude');
      assert.equal(monitor.getExternalChanges().length, 0);
    });
  });

  describe('getSummary', () => {
    it('should include file count in summary', () => {
      monitor.recordChange('/a.ts', 'write', 'claude');
      monitor.recordChange('/b.ts', 'edit', 'claude');
      const summary = monitor.getSummary();
      assert.ok(summary.filesChanged >= 2);
    });

    it('should count operations by type', () => {
      monitor.recordChange('/a.ts', 'write', 'claude');
      monitor.recordChange('/b.ts', 'write', 'claude');
      monitor.recordChange('/c.ts', 'edit', 'claude');
      const summary = monitor.getSummary();
      assert.equal(summary.operations['write'], 2);
      assert.equal(summary.operations['edit'], 1);
    });

    it('should return zero stats for empty monitor', () => {
      const summary = monitor.getSummary();
      assert.equal(summary.filesChanged, 0);
      assert.equal(summary.totalChanges, 0);
    });
  });

  describe('clear', () => {
    it('should remove all recorded changes', () => {
      monitor.recordChange('/a.ts', 'write', 'claude');
      monitor.clear();
      assert.equal(monitor.getChanges().length, 0);
    });
  });

  describe('hasChanges', () => {
    it('should return false when no changes', () => {
      assert.equal(monitor.hasChanges(), false);
    });

    it('should return true after recording a change', () => {
      monitor.recordChange('/a.ts', 'write', 'claude');
      assert.equal(monitor.hasChanges(), true);
    });
  });
});
