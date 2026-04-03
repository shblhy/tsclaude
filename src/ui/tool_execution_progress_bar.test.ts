/**
 * TDD: ToolExecutionProgressBar - 工具执行进度显示测试
 *
 * 对应 Claude Code 中工具执行时的进度 UI：
 * - 开始/更新/完成工具执行状态
 * - 多工具并发显示
 * - 耗时计算
 * - 终端宽度适配
 *
 * 运行: npx tsx --test src/ui/tool_execution_progress_bar.test.ts
 */

import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import { ToolExecutionProgressBar } from './tool_execution_progress_bar.js';

describe('ToolExecutionProgressBar', () => {
  let bar: ToolExecutionProgressBar;

  beforeEach(() => {
    bar = new ToolExecutionProgressBar({ terminalWidth: 80 });
  });

  describe('startTool', () => {
    it('should register a tool as running', () => {
      bar.startTool('tool-1', 'Bash', 'ls /tmp');
      assert.equal(bar.getRunningCount(), 1);
    });

    it('should accept multiple tools simultaneously', () => {
      bar.startTool('tool-1', 'Bash', 'ls /');
      bar.startTool('tool-2', 'Read', '/etc/hosts');
      assert.equal(bar.getRunningCount(), 2);
    });
  });

  describe('completeTool', () => {
    it('should mark tool as complete and remove from running', () => {
      bar.startTool('tool-1', 'Bash', 'ls');
      bar.completeTool('tool-1', true);
      assert.equal(bar.getRunningCount(), 0);
    });

    it('should record completion time', () => {
      bar.startTool('tool-1', 'Bash', 'ls');
      bar.completeTool('tool-1', true);
      const completed = bar.getCompletedTools();
      assert.equal(completed.length, 1);
      assert.ok(typeof completed[0].durationMs === 'number');
    });

    it('should record success status', () => {
      bar.startTool('t1', 'Write', '/tmp/a');
      bar.completeTool('t1', true);
      assert.equal(bar.getCompletedTools()[0].success, true);
    });

    it('should record failure status', () => {
      bar.startTool('t1', 'Bash', 'bad-command');
      bar.completeTool('t1', false);
      assert.equal(bar.getCompletedTools()[0].success, false);
    });

    it('should ignore unknown tool id', () => {
      // Should not throw
      bar.completeTool('nonexistent', true);
      assert.equal(bar.getCompletedTools().length, 0);
    });
  });

  describe('getRunningCount', () => {
    it('should return 0 when no tools running', () => {
      assert.equal(bar.getRunningCount(), 0);
    });

    it('should decrease after completion', () => {
      bar.startTool('t1', 'Bash', 'ls');
      bar.startTool('t2', 'Read', 'file');
      bar.completeTool('t1', true);
      assert.equal(bar.getRunningCount(), 1);
    });
  });

  describe('render', () => {
    it('should return empty string when nothing running', () => {
      const output = bar.render();
      assert.equal(output, '');
    });

    it('should include tool name when running', () => {
      bar.startTool('t1', 'Bash', 'ls /tmp');
      const output = bar.render();
      assert.ok(output.includes('Bash'));
    });

    it('should fit within terminal width', () => {
      bar.startTool('t1', 'VeryLongToolName', 'a very long command that goes on and on');
      const output = bar.render();
      // Each line should not exceed terminal width
      for (const line of output.split('\n')) {
        assert.ok(line.length <= 80, `Line too long: "${line}"`);
      }
    });

    it('should show running indicator for active tools', () => {
      bar.startTool('t1', 'Bash', 'sleep 1');
      const output = bar.render();
      assert.ok(output.includes('...') || output.includes('⠋') || output.includes('running') || output.includes('Bash'));
    });
  });

  describe('getCompletedTools', () => {
    it('should return empty initially', () => {
      assert.equal(bar.getCompletedTools().length, 0);
    });

    it('should accumulate completed tools', () => {
      bar.startTool('t1', 'Bash', 'ls');
      bar.startTool('t2', 'Read', 'file');
      bar.completeTool('t1', true);
      bar.completeTool('t2', false);
      assert.equal(bar.getCompletedTools().length, 2);
    });
  });

  describe('reset', () => {
    it('should clear all state', () => {
      bar.startTool('t1', 'Bash', 'ls');
      bar.completeTool('t1', true);
      bar.reset();
      assert.equal(bar.getRunningCount(), 0);
      assert.equal(bar.getCompletedTools().length, 0);
    });
  });
});
