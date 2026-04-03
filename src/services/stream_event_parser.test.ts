/**
 * TDD: StreamEventParser - Claude API SSE 流事件解析器
 *
 * 测试覆盖：
 * 1. 解析 text_delta 事件（文本增量）
 * 2. 解析 thinking_delta 事件（扩展思考增量）
 * 3. 解析 tool_use 开始/输入事件
 * 4. 解析 message_start / message_delta / message_stop
 * 5. 解析 content_block_start / content_block_delta / content_block_stop
 * 6. 跳过 [DONE] 行和空 data: 行
 * 7. 增量累积（文本拼接、JSON 片段拼接）
 * 8. 多事件流批量解析
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  StreamEventParser,
  parseSSELine,
  SSEEvent,
  StreamEvent,
  StreamEventType,
} from './stream_event_parser.js';

// ──────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────

function makeSSE(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

// ──────────────────────────────────────────────────────────
// Tests: parseSSELine
// ──────────────────────────────────────────────────────────

describe('parseSSELine', () => {
  it('parses event line', () => {
    const result = parseSSELine('event: message_start');
    assert.deepEqual(result, { field: 'event', value: 'message_start' });
  });

  it('parses data line with JSON', () => {
    const result = parseSSELine('data: {"type":"text_delta","delta":{"text":"hello"}}');
    assert.equal(result?.field, 'data');
    assert.ok(result?.value.includes('text_delta'));
  });

  it('returns null for empty line', () => {
    assert.equal(parseSSELine(''), null);
  });

  it('returns null for comment line', () => {
    assert.equal(parseSSELine(': ping'), null);
  });

  it('parses data [DONE]', () => {
    const result = parseSSELine('data: [DONE]');
    assert.deepEqual(result, { field: 'data', value: '[DONE]' });
  });
});

// ──────────────────────────────────────────────────────────
// Tests: StreamEventParser
// ──────────────────────────────────────────────────────────

describe('StreamEventParser', () => {
  it('emits text_delta events from SSE stream', () => {
    const parser = new StreamEventParser();
    const events: StreamEvent[] = [];
    parser.on('event', e => events.push(e));

    const raw = makeSSE('content_block_delta', {
      type: 'content_block_delta',
      index: 0,
      delta: { type: 'text_delta', text: 'Hello' },
    });
    parser.feed(raw);

    assert.equal(events.length, 1);
    assert.equal(events[0].type, 'text_delta');
    assert.equal((events[0] as any).text, 'Hello');
  });

  it('emits thinking_delta events', () => {
    const parser = new StreamEventParser();
    const events: StreamEvent[] = [];
    parser.on('event', e => events.push(e));

    const raw = makeSSE('content_block_delta', {
      type: 'content_block_delta',
      index: 0,
      delta: { type: 'thinking_delta', thinking: 'I need to consider...' },
    });
    parser.feed(raw);

    assert.equal(events.length, 1);
    assert.equal(events[0].type, 'thinking_delta');
    assert.equal((events[0] as any).thinking, 'I need to consider...');
  });

  it('emits tool_use_start on content_block_start with tool_use type', () => {
    const parser = new StreamEventParser();
    const events: StreamEvent[] = [];
    parser.on('event', e => events.push(e));

    const raw = makeSSE('content_block_start', {
      type: 'content_block_start',
      index: 1,
      content_block: { type: 'tool_use', id: 'tu_1', name: 'Bash', input: {} },
    });
    parser.feed(raw);

    assert.equal(events.length, 1);
    assert.equal(events[0].type, 'tool_use_start');
    assert.equal((events[0] as any).name, 'Bash');
    assert.equal((events[0] as any).id, 'tu_1');
  });

  it('accumulates input_json_delta into tool input', () => {
    const parser = new StreamEventParser();
    const events: StreamEvent[] = [];
    parser.on('event', e => events.push(e));

    // Start tool_use block
    parser.feed(makeSSE('content_block_start', {
      type: 'content_block_start',
      index: 1,
      content_block: { type: 'tool_use', id: 'tu_1', name: 'Bash', input: {} },
    }));

    // Feed input chunks
    parser.feed(makeSSE('content_block_delta', {
      type: 'content_block_delta',
      index: 1,
      delta: { type: 'input_json_delta', partial_json: '{"command"' },
    }));
    parser.feed(makeSSE('content_block_delta', {
      type: 'content_block_delta',
      index: 1,
      delta: { type: 'input_json_delta', partial_json: ':"ls -la"}' },
    }));

    // Stop
    parser.feed(makeSSE('content_block_stop', {
      type: 'content_block_stop',
      index: 1,
    }));

    const toolDone = events.find(e => e.type === 'tool_use_complete');
    assert.ok(toolDone, 'expected tool_use_complete event');
    assert.deepEqual((toolDone as any).input, { command: 'ls -la' });
  });

  it('emits message_start with usage info', () => {
    const parser = new StreamEventParser();
    const events: StreamEvent[] = [];
    parser.on('event', e => events.push(e));

    parser.feed(makeSSE('message_start', {
      type: 'message_start',
      message: {
        id: 'msg_1',
        model: 'claude-opus-4-5',
        usage: { input_tokens: 100, output_tokens: 0 },
      },
    }));

    const start = events.find(e => e.type === 'message_start');
    assert.ok(start);
    assert.equal((start as any).model, 'claude-opus-4-5');
    assert.equal((start as any).inputTokens, 100);
  });

  it('emits message_stop on [DONE]', () => {
    const parser = new StreamEventParser();
    const events: StreamEvent[] = [];
    parser.on('event', e => events.push(e));

    parser.feed('data: [DONE]\n\n');

    assert.ok(events.some(e => e.type === 'stream_done'));
  });

  it('accumulates text across multiple text_delta events', () => {
    const parser = new StreamEventParser();
    const texts: string[] = [];
    parser.on('event', e => {
      if (e.type === 'text_delta') texts.push((e as any).text);
    });

    for (const chunk of ['Hello', ', ', 'world', '!']) {
      parser.feed(makeSSE('content_block_delta', {
        type: 'content_block_delta',
        index: 0,
        delta: { type: 'text_delta', text: chunk },
      }));
    }

    assert.equal(texts.join(''), 'Hello, world!');
  });

  it('handles partial SSE lines via buffering', () => {
    const parser = new StreamEventParser();
    const events: StreamEvent[] = [];
    parser.on('event', e => events.push(e));

    const full = makeSSE('content_block_delta', {
      type: 'content_block_delta',
      index: 0,
      delta: { type: 'text_delta', text: 'partial' },
    });

    // Split at arbitrary boundary
    const half = Math.floor(full.length / 2);
    parser.feed(full.slice(0, half));
    assert.equal(events.length, 0); // not yet complete
    parser.feed(full.slice(half));
    assert.equal(events.length, 1);
  });

  it('emits message_delta with stop_reason and usage', () => {
    const parser = new StreamEventParser();
    const events: StreamEvent[] = [];
    parser.on('event', e => events.push(e));

    parser.feed(makeSSE('message_delta', {
      type: 'message_delta',
      delta: { stop_reason: 'end_turn', stop_sequence: null },
      usage: { output_tokens: 42 },
    }));

    const delta = events.find(e => e.type === 'message_delta');
    assert.ok(delta);
    assert.equal((delta as any).stopReason, 'end_turn');
    assert.equal((delta as any).outputTokens, 42);
  });
});
