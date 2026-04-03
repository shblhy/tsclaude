/**
 * TDD 测试：MessageToolPairRepairer
 *
 * 对应 Claude Code 的 ensureToolResultPairing 逻辑
 * 确保消息序列中每个 tool_use 调用都有对应的 tool_result 响应
 * 修复不完整对（添加占位 tool_result 或移除孤立的 tool_use）
 */
import { describe, it, expect } from 'vitest';
import {
  MessageToolPairRepairer,
  RepairAction,
  type RepairReport,
} from './message_tool_pair_repairer.js';

// 简化的消息类型（仅测试所需字段）
function userMsg(text: string) {
  return { role: 'user' as const, content: text };
}
function assistantMsg(toolUseId: string, toolName: string) {
  return {
    role: 'assistant' as const,
    content: [{ type: 'tool_use', id: toolUseId, name: toolName, input: {} }],
  };
}
function toolResultMsg(toolUseId: string, result: string) {
  return {
    role: 'user' as const,
    content: [{ type: 'tool_result', tool_use_id: toolUseId, content: result }],
  };
}

describe('MessageToolPairRepairer', () => {
  const repairer = new MessageToolPairRepairer();

  // ── healthy sequences ─────────────────────────────────────────────────────

  it('returns unchanged messages when all tool_use have matching tool_result', () => {
    const msgs = [
      userMsg('run ls'),
      assistantMsg('call-1', 'Bash'),
      toolResultMsg('call-1', 'file.txt'),
    ];
    const report = repairer.repair(msgs);
    expect(report.repaired).toHaveLength(3);
    expect(report.actions).toHaveLength(0);
  });

  it('returns unchanged messages with no tool calls', () => {
    const msgs = [
      userMsg('hello'),
      { role: 'assistant' as const, content: 'Hi!' },
    ];
    const report = repairer.repair(msgs);
    expect(report.repaired).toHaveLength(2);
    expect(report.actions).toHaveLength(0);
  });

  // ── dangling tool_use ─────────────────────────────────────────────────────

  it('inserts placeholder tool_result for dangling tool_use', () => {
    const msgs = [
      userMsg('run cmd'),
      assistantMsg('call-2', 'Bash'),
      // missing tool_result for call-2
      userMsg('follow up'),
    ];
    const report = repairer.repair(msgs);
    const action = report.actions.find(
      (a) => a.type === RepairAction.INSERT_PLACEHOLDER && a.toolUseId === 'call-2'
    );
    expect(action).toBeDefined();
  });

  it('placeholder tool_result is inserted immediately after assistant message', () => {
    const msgs = [
      userMsg('go'),
      assistantMsg('call-x', 'Read'),
      userMsg('next'),
    ];
    const report = repairer.repair(msgs);
    // The repaired sequence should have a tool_result between assistant and next user msg
    const repaired = report.repaired;
    const assistIdx = repaired.findIndex(
      (m) => m.role === 'assistant' && Array.isArray(m.content)
    );
    const after = repaired[assistIdx + 1];
    expect(after).toBeDefined();
    expect(after.role).toBe('user');
    const content = after.content as Array<{ type: string; tool_use_id?: string }>;
    const trBlock = Array.isArray(content)
      ? content.find((b) => b.type === 'tool_result')
      : undefined;
    expect(trBlock).toBeDefined();
    expect(trBlock?.tool_use_id).toBe('call-x');
  });

  // ── multiple tool calls in one assistant message ───────────────────────────

  it('inserts placeholder for each unpaired tool_use when multiple in one message', () => {
    const msgs = [
      userMsg('do stuff'),
      {
        role: 'assistant' as const,
        content: [
          { type: 'tool_use', id: 'c1', name: 'Read', input: {} },
          { type: 'tool_use', id: 'c2', name: 'Write', input: {} },
        ],
      },
      // no tool_results at all
    ];
    const report = repairer.repair(msgs);
    const ids = report.actions.map((a) => a.toolUseId);
    expect(ids).toContain('c1');
    expect(ids).toContain('c2');
  });

  // ── isHealthy ─────────────────────────────────────────────────────────────

  it('isHealthy returns true for fully paired sequence', () => {
    const msgs = [
      userMsg('cmd'),
      assistantMsg('id1', 'Bash'),
      toolResultMsg('id1', 'ok'),
    ];
    expect(repairer.isHealthy(msgs)).toBe(true);
  });

  it('isHealthy returns false for dangling tool_use', () => {
    const msgs = [userMsg('cmd'), assistantMsg('id1', 'Bash')];
    expect(repairer.isHealthy(msgs)).toBe(false);
  });

  // ── countDanglingToolUse ──────────────────────────────────────────────────

  it('countDanglingToolUse returns 0 for healthy sequence', () => {
    const msgs = [
      userMsg('x'),
      assistantMsg('a1', 'Bash'),
      toolResultMsg('a1', 'done'),
    ];
    expect(repairer.countDanglingToolUse(msgs)).toBe(0);
  });

  it('countDanglingToolUse returns 2 when two unpaired calls', () => {
    const msgs = [
      userMsg('x'),
      {
        role: 'assistant' as const,
        content: [
          { type: 'tool_use', id: 'u1', name: 'Read', input: {} },
          { type: 'tool_use', id: 'u2', name: 'Bash', input: {} },
        ],
      },
    ];
    expect(repairer.countDanglingToolUse(msgs)).toBe(2);
  });
});
