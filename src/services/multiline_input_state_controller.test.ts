/**
 * TDD: MultilineInputStateController - 多行输入状态控制器
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MultilineInputStateController, InputMode } from './multiline_input_state_controller.js';

describe('MultilineInputStateController', () => {
  it('starts in single-line mode', () => {
    const ctrl = new MultilineInputStateController();
    assert.equal(ctrl.mode, InputMode.SingleLine);
    assert.equal(ctrl.lines.length, 1);
    assert.equal(ctrl.lines[0], '');
  });

  it('typeChar appends character to current line', () => {
    const ctrl = new MultilineInputStateController();
    ctrl.typeChar('h');
    ctrl.typeChar('i');
    assert.equal(ctrl.currentLine, 'hi');
  });

  it('enterNewline in single-line mode submits', () => {
    const ctrl = new MultilineInputStateController();
    ctrl.typeChar('a');
    ctrl.typeChar('b');
    const submitted = ctrl.enterNewline();
    assert.equal(submitted, true);
    assert.equal(ctrl.submittedText, 'ab');
  });

  it('enableMultiline switches to multi-line mode', () => {
    const ctrl = new MultilineInputStateController();
    ctrl.enableMultiline();
    assert.equal(ctrl.mode, InputMode.MultiLine);
  });

  it('enterNewline in multi-line mode adds new line', () => {
    const ctrl = new MultilineInputStateController();
    ctrl.enableMultiline();
    ctrl.typeChar('l');
    ctrl.typeChar('1');
    const submitted = ctrl.enterNewline();
    assert.equal(submitted, false);
    assert.equal(ctrl.lines.length, 2);
    assert.equal(ctrl.lines[0], 'l1');
    assert.equal(ctrl.currentLine, '');
  });

  it('submit in multi-line mode joins lines with newline', () => {
    const ctrl = new MultilineInputStateController();
    ctrl.enableMultiline();
    ctrl.typeChar('a');
    ctrl.enterNewline();
    ctrl.typeChar('b');
    ctrl.submit();
    assert.equal(ctrl.submittedText, 'a\nb');
  });

  it('backspace removes last char from current line', () => {
    const ctrl = new MultilineInputStateController();
    ctrl.typeChar('x');
    ctrl.typeChar('y');
    ctrl.backspace();
    assert.equal(ctrl.currentLine, 'x');
  });

  it('backspace at start of line in multi-line mode merges with prev line', () => {
    const ctrl = new MultilineInputStateController();
    ctrl.enableMultiline();
    ctrl.typeChar('a');
    ctrl.enterNewline();
    ctrl.typeChar('b');
    // move cursor to start of line 2
    ctrl.backspaceAll();
    ctrl.backspace(); // should merge line 2 into line 1
    assert.equal(ctrl.lines.length, 1);
    assert.equal(ctrl.currentLine, 'a');
  });

  it('reset clears all state back to single-line empty', () => {
    const ctrl = new MultilineInputStateController();
    ctrl.enableMultiline();
    ctrl.typeChar('x');
    ctrl.enterNewline();
    ctrl.typeChar('y');
    ctrl.reset();
    assert.equal(ctrl.mode, InputMode.SingleLine);
    assert.equal(ctrl.lines.length, 1);
    assert.equal(ctrl.currentLine, '');
    assert.equal(ctrl.submittedText, null);
  });

  it('currentLineIndex tracks active line', () => {
    const ctrl = new MultilineInputStateController();
    ctrl.enableMultiline();
    assert.equal(ctrl.currentLineIndex, 0);
    ctrl.enterNewline();
    assert.equal(ctrl.currentLineIndex, 1);
  });
});
