/**
 * TDD: HotkeySequenceDetector - 热键序列检测器
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HotkeySequenceDetector, HotkeyEvent } from './hotkey_sequence_detector.js';

describe('HotkeySequenceDetector', () => {
  it('detects registered single-key hotkey', () => {
    const detector = new HotkeySequenceDetector();
    const hits: string[] = [];
    detector.register({ id: 'ctrl-c', keys: ['\x03'], onMatch: () => hits.push('ctrl-c') });
    detector.push('\x03');
    assert.deepEqual(hits, ['ctrl-c']);
  });

  it('does not fire for unregistered key', () => {
    const detector = new HotkeySequenceDetector();
    const hits: string[] = [];
    detector.register({ id: 'ctrl-c', keys: ['\x03'], onMatch: () => hits.push('ctrl-c') });
    detector.push('a');
    assert.deepEqual(hits, []);
  });

  it('detects multi-key sequence', () => {
    const detector = new HotkeySequenceDetector();
    const hits: string[] = [];
    // ESC + [ = sequence for cursor keys prefix
    detector.register({ id: 'esc-bracket', keys: ['\x1b', '['], onMatch: () => hits.push('seq') });
    detector.push('\x1b');
    assert.deepEqual(hits, []);
    detector.push('[');
    assert.deepEqual(hits, ['seq']);
  });

  it('resets sequence state after successful match', () => {
    const detector = new HotkeySequenceDetector();
    const hits: string[] = [];
    detector.register({ id: 'seq', keys: ['a', 'b'], onMatch: () => hits.push('ab') });
    detector.push('a');
    detector.push('b');
    detector.push('a');
    detector.push('b');
    assert.deepEqual(hits, ['ab', 'ab']);
  });

  it('resets sequence on non-matching key', () => {
    const detector = new HotkeySequenceDetector();
    const hits: string[] = [];
    detector.register({ id: 'seq', keys: ['a', 'b'], onMatch: () => hits.push('ab') });
    detector.push('a');
    detector.push('x'); // breaks sequence
    detector.push('b'); // doesn't complete 'a','b' sequence
    assert.deepEqual(hits, []);
  });

  it('unregister removes hotkey', () => {
    const detector = new HotkeySequenceDetector();
    const hits: string[] = [];
    detector.register({ id: 'ctrl-c', keys: ['\x03'], onMatch: () => hits.push('ctrl-c') });
    detector.unregister('ctrl-c');
    detector.push('\x03');
    assert.deepEqual(hits, []);
  });

  it('matchCount tracks total matches', () => {
    const detector = new HotkeySequenceDetector();
    detector.register({ id: 'k', keys: ['k'], onMatch: () => {} });
    detector.push('k');
    detector.push('k');
    detector.push('k');
    assert.equal(detector.matchCount, 3);
  });

  it('multiple hotkeys can be registered and fire independently', () => {
    const detector = new HotkeySequenceDetector();
    const hits: string[] = [];
    detector.register({ id: 'a', keys: ['a'], onMatch: () => hits.push('a') });
    detector.register({ id: 'b', keys: ['b'], onMatch: () => hits.push('b') });
    detector.push('a');
    detector.push('b');
    assert.deepEqual(hits, ['a', 'b']);
  });
});
