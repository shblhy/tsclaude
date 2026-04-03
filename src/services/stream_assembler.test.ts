/**
 * TDD: StreamAssembler 测试
 *
 * 覆盖：
 * - push text chunks 拼接文本
 * - push tool_use_start/tool_input_delta/tool_use_end 组装工具调用
 * - 多工具调用顺序保留
 * - push stop 记录 stopReason
 * - push usage 累加 token 用量
 * - finish 返回 done=true
 * - peek 返回 done=false，不改变状态
 * - reset 清空所有状态
 * - 未完成的 tool_use 不出现在 toolCalls 中
 * - 未知 toolUseId 的 delta/end 忽略
 * - 多次 usage chunk 累加
 */
import { describe, it, expect } from 'vitest';
import { StreamAssembler } from './stream_assembler';

describe('StreamAssembler text', () => {
  it('concatenates text chunks', () => {
    const asm = new StreamAssembler();
    asm.push({ type: 'text', text: 'Hello' });
    asm.push({ type: 'text', text: ', world!' });
    const result = asm.finish();
    expect(result.text).toBe('Hello, world!');
  });

  it('returns empty string when no text chunks', () => {
    const asm = new StreamAssembler();
    const result = asm.finish();
    expect(result.text).toBe('');
  });
});

describe('StreamAssembler tool calls', () => {
  it('assembles a single tool call', () => {
    const asm = new StreamAssembler();
    asm.push({ type: 'tool_use_start', toolName: 'Read', toolUseId: 'tu_1' });
    asm.push({ type: 'tool_input_delta', toolUseId: 'tu_1', delta: '{"file_path":' });
    asm.push({ type: 'tool_input_delta', toolUseId: 'tu_1', delta: '"/foo.ts"}' });
    asm.push({ type: 'tool_use_end', toolUseId: 'tu_1' });
    const result = asm.finish();
    expect(result.toolCalls).toHaveLength(1);
    expect(result.toolCalls[0].toolName).toBe('Read');
    expect(result.toolCalls[0].toolUseId).toBe('tu_1');
    expect(result.toolCalls[0].rawInput).toBe('{"file_path":"/foo.ts"}');
  });

  it('assembles multiple tool calls in order', () => {
    const asm = new StreamAssembler();
    asm.push({ type: 'tool_use_start', toolName: 'Read', toolUseId: 'tu_1' });
    asm.push({ type: 'tool_use_end', toolUseId: 'tu_1' });
    asm.push({ type: 'tool_use_start', toolName: 'Bash', toolUseId: 'tu_2' });
    asm.push({ type: 'tool_use_end', toolUseId: 'tu_2' });
    const result = asm.finish();
    expect(result.toolCalls).toHaveLength(2);
    expect(result.toolCalls[0].toolName).toBe('Read');
    expect(result.toolCalls[1].toolName).toBe('Bash');
  });

  it('incomplete tool_use not included in toolCalls', () => {
    const asm = new StreamAssembler();
    asm.push({ type: 'tool_use_start', toolName: 'Read', toolUseId: 'tu_1' });
    // no tool_use_end
    const result = asm.finish();
    expect(result.toolCalls).toHaveLength(0);
  });

  it('ignores delta with unknown toolUseId', () => {
    const asm = new StreamAssembler();
    asm.push({ type: 'tool_input_delta', toolUseId: 'unknown', delta: 'data' });
    const result = asm.finish();
    expect(result.toolCalls).toHaveLength(0);
  });

  it('ignores end with unknown toolUseId', () => {
    const asm = new StreamAssembler();
    asm.push({ type: 'tool_use_end', toolUseId: 'unknown' });
    const result = asm.finish();
    expect(result.toolCalls).toHaveLength(0);
  });
});

describe('StreamAssembler stop and usage', () => {
  it('records stopReason from stop chunk', () => {
    const asm = new StreamAssembler();
    asm.push({ type: 'stop', stopReason: 'end_turn' });
    const result = asm.finish();
    expect(result.stopReason).toBe('end_turn');
  });

  it('stopReason is undefined when no stop chunk', () => {
    const asm = new StreamAssembler();
    const result = asm.finish();
    expect(result.stopReason).toBeUndefined();
  });

  it('accumulates token usage from single usage chunk', () => {
    const asm = new StreamAssembler();
    asm.push({ type: 'usage', inputTokens: 100, outputTokens: 50 });
    const result = asm.finish();
    expect(result.usage.inputTokens).toBe(100);
    expect(result.usage.outputTokens).toBe(50);
  });

  it('accumulates token usage across multiple usage chunks', () => {
    const asm = new StreamAssembler();
    asm.push({ type: 'usage', inputTokens: 100, outputTokens: 50 });
    asm.push({ type: 'usage', inputTokens: 10, outputTokens: 5 });
    const result = asm.finish();
    expect(result.usage.inputTokens).toBe(110);
    expect(result.usage.outputTokens).toBe(55);
  });
});

describe('StreamAssembler finish/peek', () => {
  it('finish returns done=true', () => {
    const asm = new StreamAssembler();
    asm.push({ type: 'text', text: 'hi' });
    const result = asm.finish();
    expect(result.done).toBe(true);
  });

  it('peek returns done=false', () => {
    const asm = new StreamAssembler();
    asm.push({ type: 'text', text: 'hi' });
    const snapshot = asm.peek();
    expect(snapshot.done).toBe(false);
  });

  it('peek does not consume chunks', () => {
    const asm = new StreamAssembler();
    asm.push({ type: 'text', text: 'hello' });
    asm.peek();
    asm.push({ type: 'text', text: ' world' });
    const result = asm.finish();
    expect(result.text).toBe('hello world');
  });
});

describe('StreamAssembler reset', () => {
  it('clears text after reset', () => {
    const asm = new StreamAssembler();
    asm.push({ type: 'text', text: 'old text' });
    asm.reset();
    const result = asm.finish();
    expect(result.text).toBe('');
  });

  it('clears toolCalls after reset', () => {
    const asm = new StreamAssembler();
    asm.push({ type: 'tool_use_start', toolName: 'Read', toolUseId: 'tu_1' });
    asm.push({ type: 'tool_use_end', toolUseId: 'tu_1' });
    asm.reset();
    const result = asm.finish();
    expect(result.toolCalls).toHaveLength(0);
  });

  it('clears stopReason after reset', () => {
    const asm = new StreamAssembler();
    asm.push({ type: 'stop', stopReason: 'end_turn' });
    asm.reset();
    const result = asm.finish();
    expect(result.stopReason).toBeUndefined();
  });

  it('clears usage after reset', () => {
    const asm = new StreamAssembler();
    asm.push({ type: 'usage', inputTokens: 100, outputTokens: 50 });
    asm.reset();
    const result = asm.finish();
    expect(result.usage.inputTokens).toBe(0);
    expect(result.usage.outputTokens).toBe(0);
  });

  it('done resets to false after reset', () => {
    const asm = new StreamAssembler();
    asm.finish();
    asm.reset();
    const result = asm.finish();
    expect(result.done).toBe(true);
  });
});
