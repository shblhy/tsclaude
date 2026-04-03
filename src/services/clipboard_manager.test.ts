/**
 * TDD: ClipboardManager - 剪贴板操作管理器
 * 对应 Claude Code 的 useCopyOnSelect.ts 和剪贴板相关功能
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ClipboardManager } from './clipboard_manager.js';

describe('ClipboardManager', () => {
  it('stores text in internal clipboard', () => {
    const cm = new ClipboardManager({ useMockClipboard: true });
    cm.copy('hello world');
    assert.equal(cm.getLastCopied(), 'hello world');
  });

  it('paste returns last copied text', () => {
    const cm = new ClipboardManager({ useMockClipboard: true });
    cm.copy('test content');
    assert.equal(cm.paste(), 'test content');
  });

  it('paste returns empty string when nothing copied', () => {
    const cm = new ClipboardManager({ useMockClipboard: true });
    assert.equal(cm.paste(), '');
  });

  it('history records all copied items', () => {
    const cm = new ClipboardManager({ useMockClipboard: true });
    cm.copy('a');
    cm.copy('b');
    cm.copy('c');
    assert.deepEqual(cm.history, ['a', 'b', 'c']);
  });

  it('history is capped at maxHistorySize', () => {
    const cm = new ClipboardManager({ useMockClipboard: true, maxHistorySize: 3 });
    cm.copy('a');
    cm.copy('b');
    cm.copy('c');
    cm.copy('d');
    assert.equal(cm.history.length, 3);
    assert.ok(!cm.history.includes('a'));
  });

  it('formatForCopy strips ANSI codes', () => {
    const cm = new ClipboardManager({ useMockClipboard: true });
    const result = cm.formatForCopy('\x1b[31mred text\x1b[0m');
    assert.equal(result, 'red text');
  });

  it('copyFormatted strips ANSI and stores', () => {
    const cm = new ClipboardManager({ useMockClipboard: true });
    cm.copyFormatted('\x1b[32msuccess\x1b[0m');
    assert.equal(cm.getLastCopied(), 'success');
  });

  it('clear() empties history', () => {
    const cm = new ClipboardManager({ useMockClipboard: true });
    cm.copy('x');
    cm.clear();
    assert.equal(cm.history.length, 0);
  });

  it('copyCount tracks number of copies', () => {
    const cm = new ClipboardManager({ useMockClipboard: true });
    cm.copy('a');
    cm.copy('b');
    assert.equal(cm.copyCount, 2);
  });
});
