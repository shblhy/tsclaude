/**
 * AgentId 单元测试 (Feature 360)
 *
 * 对应 Claude Code 的 src/utils/agentId.ts
 * 测试确定性 Agent ID 与 Request ID 的格式化与解析。
 */
import { describe, it, expect } from 'vitest';
import {
  formatAgentId,
  parseAgentId,
  generateRequestId,
  parseRequestId,
} from './agent_id.js';

describe('formatAgentId', () => {
  it('formats agent id as name@team', () => {
    expect(formatAgentId('tester', 'my-project')).toBe('tester@my-project');
  });

  it('handles special characters in names', () => {
    expect(formatAgentId('agent-1', 'team_alpha')).toBe('agent-1@team_alpha');
  });

  it('handles empty strings', () => {
    expect(formatAgentId('', '')).toBe('@');
  });
});

describe('parseAgentId', () => {
  it('parses valid agent id', () => {
    const result = parseAgentId('tester@my-project');
    expect(result).not.toBeNull();
    expect(result!.agentName).toBe('tester');
    expect(result!.teamName).toBe('my-project');
  });

  it('returns null for id without @', () => {
    expect(parseAgentId('no-at-sign')).toBeNull();
  });

  it('uses first @ as separator', () => {
    const result = parseAgentId('name@team@extra');
    expect(result).not.toBeNull();
    expect(result!.agentName).toBe('name');
    expect(result!.teamName).toBe('team@extra');
  });

  it('handles edge case with @ at start', () => {
    const result = parseAgentId('@team');
    expect(result).not.toBeNull();
    expect(result!.agentName).toBe('');
    expect(result!.teamName).toBe('team');
  });
});

describe('generateRequestId', () => {
  it('generates id with format requestType-timestamp@agentId', () => {
    const before = Date.now();
    const id = generateRequestId('query', 'agent@team');
    const after = Date.now();

    expect(id).toMatch(/^query-\d+@agent@team$/);

    const parsed = parseRequestId(id);
    expect(parsed).not.toBeNull();
    expect(parsed!.timestamp).toBeGreaterThanOrEqual(before);
    expect(parsed!.timestamp).toBeLessThanOrEqual(after);
  });

  it('includes the full agentId', () => {
    const id = generateRequestId('task', 'worker@project');
    expect(id).toContain('@worker@project');
  });
});

describe('parseRequestId', () => {
  it('parses valid request id', () => {
    const id = 'query-1700000000000@agent@team';
    const result = parseRequestId(id);
    expect(result).not.toBeNull();
    expect(result!.requestType).toBe('query');
    expect(result!.timestamp).toBe(1700000000000);
    expect(result!.agentId).toBe('agent@team');
  });

  it('returns null for id without @', () => {
    expect(parseRequestId('no-at-sign')).toBeNull();
  });

  it('returns null for id without dash in prefix', () => {
    expect(parseRequestId('nodash@agent')).toBeNull();
  });

  it('returns null for non-numeric timestamp', () => {
    expect(parseRequestId('type-abc@agent')).toBeNull();
  });

  it('roundtrip: generate then parse', () => {
    const agentId = 'builder@main-project';
    const requestType = 'execute';
    const id = generateRequestId(requestType, agentId);
    const parsed = parseRequestId(id);

    expect(parsed).not.toBeNull();
    expect(parsed!.requestType).toBe(requestType);
    expect(parsed!.agentId).toBe(agentId);
  });
});
