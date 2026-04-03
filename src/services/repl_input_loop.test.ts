/**
 * TDD: ReplInputLoop - REPL readline 集成输入循环测试
 *
 * 对应 Claude Code 中 REPL 的输入处理逻辑：
 * - readline 接口封装
 * - 历史记录集成
 * - 多行输入检测（以 \ 结尾）
 * - Ctrl+C 中断处理
 * - 提示符定制
 *
 * 运行: npx tsx --test src/services/repl_input_loop.test.ts
 */

import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import { ReplInputLoop, InputLoopOptions } from './repl_input_loop.js';

describe('ReplInputLoop', () => {
  let loop: ReplInputLoop;

  beforeEach(() => {
    loop = new ReplInputLoop({
      prompt: '> ',
      historySize: 100,
    });
  });

  describe('constructor', () => {
    it('should initialize with default prompt', () => {
      const l = new ReplInputLoop({});
      assert.ok(typeof l.getPrompt() === 'string');
    });

    it('should accept custom prompt', () => {
      assert.equal(loop.getPrompt(), '> ');
    });
  });

  describe('setPrompt', () => {
    it('should update the prompt string', () => {
      loop.setPrompt('claude> ');
      assert.equal(loop.getPrompt(), 'claude> ');
    });
  });

  describe('isMultilineInput', () => {
    it('should detect backslash continuation', () => {
      assert.equal(loop.isMultilineInput('hello \\'), true);
    });

    it('should not treat normal lines as multiline', () => {
      assert.equal(loop.isMultilineInput('hello world'), false);
    });

    it('should detect triple-backtick start', () => {
      assert.equal(loop.isMultilineInput('```python'), true);
    });

    it('should not flag empty line as multiline', () => {
      assert.equal(loop.isMultilineInput(''), false);
    });
  });

  describe('addToHistory', () => {
    it('should add input to history', () => {
      loop.addToHistory('first command');
      assert.equal(loop.getHistory().length, 1);
    });

    it('should not add empty strings to history', () => {
      loop.addToHistory('');
      assert.equal(loop.getHistory().length, 0);
    });

    it('should not add whitespace-only strings', () => {
      loop.addToHistory('   ');
      assert.equal(loop.getHistory().length, 0);
    });

    it('should deduplicate consecutive identical entries', () => {
      loop.addToHistory('ls');
      loop.addToHistory('ls');
      assert.equal(loop.getHistory().length, 1);
    });

    it('should respect historySize limit', () => {
      const smallLoop = new ReplInputLoop({ historySize: 3 });
      smallLoop.addToHistory('a');
      smallLoop.addToHistory('b');
      smallLoop.addToHistory('c');
      smallLoop.addToHistory('d');
      assert.equal(smallLoop.getHistory().length, 3);
    });
  });

  describe('getHistory', () => {
    it('should return empty history initially', () => {
      assert.equal(loop.getHistory().length, 0);
    });

    it('should return commands in insertion order', () => {
      loop.addToHistory('first');
      loop.addToHistory('second');
      const h = loop.getHistory();
      assert.equal(h[0], 'first');
      assert.equal(h[1], 'second');
    });
  });

  describe('clearHistory', () => {
    it('should empty the history', () => {
      loop.addToHistory('cmd1');
      loop.clearHistory();
      assert.equal(loop.getHistory().length, 0);
    });
  });

  describe('assembleMultiline', () => {
    it('should join continuation lines removing backslashes', () => {
      const lines = ['hello \\', 'world'];
      const result = loop.assembleMultiline(lines);
      assert.equal(result, 'hello world');
    });

    it('should handle single line without continuation', () => {
      const result = loop.assembleMultiline(['single line']);
      assert.equal(result, 'single line');
    });

    it('should handle multiple continuation lines', () => {
      const lines = ['a \\', 'b \\', 'c'];
      const result = loop.assembleMultiline(lines);
      assert.equal(result, 'a b c');
    });
  });

  describe('isExitCommand', () => {
    it('should detect /exit command', () => {
      assert.equal(loop.isExitCommand('/exit'), true);
    });

    it('should detect /quit command', () => {
      assert.equal(loop.isExitCommand('/quit'), true);
    });

    it('should detect exit keyword', () => {
      assert.equal(loop.isExitCommand('exit'), true);
    });

    it('should not flag regular input as exit', () => {
      assert.equal(loop.isExitCommand('hello'), false);
    });
  });

  describe('getStats', () => {
    it('should track total inputs processed', () => {
      loop.addToHistory('cmd1');
      loop.addToHistory('cmd2');
      const stats = loop.getStats();
      assert.equal(stats.historySize, 2);
    });

    it('should have prompt in stats', () => {
      const stats = loop.getStats();
      assert.equal(stats.prompt, '> ');
    });
  });
});
