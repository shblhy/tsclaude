/**
 * TDD: MultiLineEditorState - 多行输入编辑器状态机
 *
 * 测试覆盖：
 * 1. 单行输入 isComplete=true（无括号未闭合）
 * 2. 括号未闭合时 isComplete=false（等待更多输入）
 * 3. 括号闭合后 isComplete=true
 * 4. 反斜杠换行续行模式
 * 5. 三引号字符串检测
 * 6. 粘贴多行内容直接视为完整
 * 7. 空输入 isComplete=true
 * 8. 计算缩进提示（基于未闭合括号深度）
 * 9. reset 清除状态
 * 10. 当前行数计数
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MultiLineEditorState,
  analyzeCompletion,
  CompletionAnalysis,
} from './multiline_editor_state.js';

// ──────────────────────────────────────────────────────────
// Tests: analyzeCompletion
// ──────────────────────────────────────────────────────────

describe('analyzeCompletion', () => {
  it('simple text is complete', () => {
    const r = analyzeCompletion('hello world');
    assert.equal(r.isComplete, true);
    assert.equal(r.openBrackets, 0);
  });

  it('unclosed ( makes incomplete', () => {
    const r = analyzeCompletion('fn(arg1, ');
    assert.equal(r.isComplete, false);
    assert.equal(r.openBrackets, 1);
  });

  it('matched parens is complete', () => {
    const r = analyzeCompletion('fn(arg1, arg2)');
    assert.equal(r.isComplete, true);
  });

  it('unclosed { makes incomplete', () => {
    const r = analyzeCompletion('const obj = {');
    assert.equal(r.isComplete, false);
  });

  it('triple backtick opens code block', () => {
    const r = analyzeCompletion('```python\ncode here');
    assert.equal(r.isComplete, false);
    assert.equal(r.inCodeBlock, true);
  });

  it('triple backtick closed is complete', () => {
    const r = analyzeCompletion('```python\ncode here\n```');
    assert.equal(r.isComplete, true);
    assert.equal(r.inCodeBlock, false);
  });

  it('empty string is complete', () => {
    const r = analyzeCompletion('');
    assert.equal(r.isComplete, true);
  });

  it('backslash at end of line means continuation', () => {
    const r = analyzeCompletion('long command \\');
    assert.equal(r.isComplete, false);
    assert.equal(r.hasContinuation, true);
  });
});

// ──────────────────────────────────────────────────────────
// Tests: MultiLineEditorState
// ──────────────────────────────────────────────────────────

describe('MultiLineEditorState', () => {
  it('starts empty and complete', () => {
    const state = new MultiLineEditorState();
    assert.equal(state.lineCount, 0);
    assert.equal(state.isComplete(), true);
  });

  it('single complete line', () => {
    const state = new MultiLineEditorState();
    state.appendLine('hello world');
    assert.equal(state.isComplete(), true);
    assert.equal(state.lineCount, 1);
  });

  it('incomplete input awaits more', () => {
    const state = new MultiLineEditorState();
    state.appendLine('fn(');
    assert.equal(state.isComplete(), false);
    state.appendLine('  arg1,');
    assert.equal(state.isComplete(), false);
    state.appendLine(')');
    assert.equal(state.isComplete(), true);
  });

  it('indent hint matches open bracket depth', () => {
    const state = new MultiLineEditorState();
    state.appendLine('fn(');
    assert.equal(state.indentHint(), '  '); // 2 spaces per level
    state.appendLine('  nested(');
    assert.equal(state.indentHint(), '    '); // 4 spaces
  });

  it('reset clears all state', () => {
    const state = new MultiLineEditorState();
    state.appendLine('fn(');
    state.reset();
    assert.equal(state.lineCount, 0);
    assert.equal(state.isComplete(), true);
  });

  it('getFullText joins lines with newline', () => {
    const state = new MultiLineEditorState();
    state.appendLine('line1');
    state.appendLine('line2');
    assert.equal(state.getFullText(), 'line1\nline2');
  });

  it('paste mode: multi-line paste treated as complete', () => {
    const state = new MultiLineEditorState();
    state.paste('line1\nline2\nline3');
    assert.equal(state.isComplete(), true);
    assert.equal(state.lineCount, 3);
  });

  it('continuation line appended correctly', () => {
    const state = new MultiLineEditorState();
    state.appendLine('long command \\');
    assert.equal(state.isComplete(), false);
    state.appendLine('continued');
    assert.equal(state.isComplete(), true);
  });
});
