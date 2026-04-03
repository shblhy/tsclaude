/**
 * TDD: AgentOutputParser - Agent 输出解析器
 *
 * 对应 Claude Code 的 Agent 子系统输出处理：
 * - 解析 agent 任务完成后的结构化输出
 * - 提取最终答案（去除 thinking 块）
 * - 提取工具调用记录列表
 * - 检测 agent 是否成功完成任务
 * - 解析 agent 输出中的文件修改列表
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AgentOutputParser } from './agent_output_parser.js';

describe('AgentOutputParser', () => {
  const parser = new AgentOutputParser();

  describe('extractFinalAnswer', () => {
    it('extracts plain text answer', () => {
      const output = 'The answer is 42.';
      assert.equal(parser.extractFinalAnswer(output), 'The answer is 42.');
    });

    it('strips thinking tags from output', () => {
      const output = '<thinking>\nLet me think about this...\n</thinking>\nThe answer is 42.';
      assert.equal(parser.extractFinalAnswer(output), 'The answer is 42.');
    });

    it('handles multiple thinking blocks', () => {
      const output = '<thinking>Step 1</thinking>\n<thinking>Step 2</thinking>\nFinal answer.';
      assert.equal(parser.extractFinalAnswer(output).trim(), 'Final answer.');
    });

    it('returns trimmed result', () => {
      const output = '  \n  Result text  \n  ';
      assert.equal(parser.extractFinalAnswer(output), 'Result text');
    });
  });

  describe('isSuccess', () => {
    it('returns true for normal completion', () => {
      assert.equal(parser.isSuccess('Task completed successfully.'), true);
    });

    it('returns false when output contains error markers', () => {
      assert.equal(parser.isSuccess('Error: command not found'), false);
    });

    it('returns false for empty output', () => {
      assert.equal(parser.isSuccess(''), false);
    });

    it('returns false when output contains failure keywords', () => {
      assert.equal(parser.isSuccess('Failed to execute the command'), false);
    });
  });

  describe('extractToolCalls', () => {
    it('returns empty array when no tool calls', () => {
      const result = parser.extractToolCalls('Just plain text output');
      assert.equal(result.length, 0);
    });

    it('extracts tool call from structured output', () => {
      const output = '[TOOL_CALL: Bash] echo hello\n[TOOL_RESULT]: hello';
      const calls = parser.extractToolCalls(output);
      assert.ok(calls.length > 0);
      assert.equal(calls[0].name, 'Bash');
    });

    it('extracts multiple tool calls', () => {
      const output = '[TOOL_CALL: Read] src/main.ts\n[TOOL_CALL: Write] src/util.ts';
      const calls = parser.extractToolCalls(output);
      assert.equal(calls.length, 2);
    });
  });

  describe('extractModifiedFiles', () => {
    it('returns empty array for output without file modifications', () => {
      const result = parser.extractModifiedFiles('No files were changed.');
      assert.equal(result.length, 0);
    });

    it('extracts file paths from Write tool calls', () => {
      const output = '[TOOL_CALL: Write] /src/utils.ts\n[TOOL_CALL: Edit] /src/main.ts';
      const files = parser.extractModifiedFiles(output);
      assert.ok(files.includes('/src/utils.ts'));
      assert.ok(files.includes('/src/main.ts'));
    });
  });

  describe('getSummary', () => {
    it('returns structured summary from agent output', () => {
      const output = '<thinking>Planning</thinking>\nCompleted the task.\n[TOOL_CALL: Bash] ls';
      const summary = parser.getSummary(output);
      assert.ok(typeof summary.answer === 'string');
      assert.ok(typeof summary.success === 'boolean');
      assert.ok(Array.isArray(summary.toolCalls));
      assert.ok(Array.isArray(summary.modifiedFiles));
    });

    it('success is false for error output', () => {
      const summary = parser.getSummary('Error: something went wrong');
      assert.equal(summary.success, false);
    });
  });
});
