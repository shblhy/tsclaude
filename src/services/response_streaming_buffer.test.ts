/**
 * TDD: ResponseStreamingBuffer - 响应流缓冲器
 *
 * 测试覆盖：
 * 1. 追加文本块到缓冲区
 * 2. 获取完整累积文本
 * 3. 按完整句子flush
 * 4. 检测流是否结束
 * 5. 重置缓冲区
 * 6. 获取最后N个字符
 * 7. 统计已接收token数
 * 8. 检测换行符并通知
 * 9. 缓冲区大小
 * 10. 多次追加后合并文本
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ResponseStreamingBuffer } from './response_streaming_buffer.js';

describe('ResponseStreamingBuffer', () => {
  it('appends text chunks to the buffer', () => {
    const buf = new ResponseStreamingBuffer();
    buf.append('Hello');
    buf.append(', world');
    assert.equal(buf.text, 'Hello, world');
  });

  it('returns full accumulated text', () => {
    const buf = new ResponseStreamingBuffer();
    buf.append('TypeScript');
    buf.append(' is great');
    assert.equal(buf.text, 'TypeScript is great');
  });

  it('returns buffer size in characters', () => {
    const buf = new ResponseStreamingBuffer();
    buf.append('Hello');
    assert.equal(buf.size, 5);
  });

  it('marks stream as complete', () => {
    const buf = new ResponseStreamingBuffer();
    buf.append('Done');
    assert.equal(buf.isComplete, false);
    buf.complete();
    assert.equal(buf.isComplete, true);
  });

  it('resets the buffer clearing all content', () => {
    const buf = new ResponseStreamingBuffer();
    buf.append('some text');
    buf.complete();
    buf.reset();
    assert.equal(buf.text, '');
    assert.equal(buf.isComplete, false);
    assert.equal(buf.size, 0);
  });

  it('gets last N characters from buffer', () => {
    const buf = new ResponseStreamingBuffer();
    buf.append('Hello, World!');
    assert.equal(buf.tail(6), 'orld!');
  });

  it('counts appended chunks', () => {
    const buf = new ResponseStreamingBuffer();
    buf.append('a');
    buf.append('b');
    buf.append('c');
    assert.equal(buf.chunkCount, 3);
  });

  it('detects if buffer ends with newline', () => {
    const buf = new ResponseStreamingBuffer();
    buf.append('line one\n');
    assert.equal(buf.endsWithNewline(), true);
    buf.append('line two');
    assert.equal(buf.endsWithNewline(), false);
  });

  it('extracts complete lines from buffer', () => {
    const buf = new ResponseStreamingBuffer();
    buf.append('line1\nline2\npartial');
    const lines = buf.extractCompleteLines();
    assert.deepEqual(lines, ['line1', 'line2']);
  });

  it('handles empty buffer correctly', () => {
    const buf = new ResponseStreamingBuffer();
    assert.equal(buf.text, '');
    assert.equal(buf.size, 0);
    assert.equal(buf.chunkCount, 0);
    assert.equal(buf.isComplete, false);
  });
});
