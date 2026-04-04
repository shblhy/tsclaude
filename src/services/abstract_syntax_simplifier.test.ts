/**
 * TDD: AbstractSyntaxSimplifier - 抽象语法表达式简化器
 *
 * 测试覆盖：
 * 1. 去除冗余外层括号
 * 2. 展开双重否定
 * 3. 加法恒等式 x+0=x
 * 4. 乘法恒等式 x*1=x
 * 5. 零乘法 x*0=0
 * 6. 逻辑与简化 true&&x=x
 * 7. 逻辑或简化 false||x=x
 * 8. 嵌套括号展开 ((x))=x
 * 9. 统计简化步骤数
 * 10. 记录简化历史
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AbstractSyntaxSimplifier } from './abstract_syntax_simplifier.js';

describe('AbstractSyntaxSimplifier', () => {
  it('removes unnecessary outer parentheses', () => {
    const s = new AbstractSyntaxSimplifier();
    assert.equal(s.simplify('(a + b)'), 'a + b');
  });

  it('preserves necessary parentheses for operator precedence', () => {
    const s = new AbstractSyntaxSimplifier();
    assert.equal(s.simplify('(a + b) * c'), '(a + b) * c');
  });

  it('flattens double-nested redundant parens', () => {
    const s = new AbstractSyntaxSimplifier();
    assert.equal(s.simplify('((x))'), 'x');
  });

  it('eliminates double negation', () => {
    const s = new AbstractSyntaxSimplifier();
    assert.equal(s.simplify('!!x'), 'x');
  });

  it('simplifies x + 0 to x', () => {
    const s = new AbstractSyntaxSimplifier();
    assert.equal(s.simplify('x + 0'), 'x');
  });

  it('simplifies x * 1 to x', () => {
    const s = new AbstractSyntaxSimplifier();
    assert.equal(s.simplify('x * 1'), 'x');
  });

  it('simplifies x * 0 to 0', () => {
    const s = new AbstractSyntaxSimplifier();
    assert.equal(s.simplify('x * 0'), '0');
  });

  it('simplifies true && x to x', () => {
    const s = new AbstractSyntaxSimplifier();
    assert.equal(s.simplify('true && x'), 'x');
  });

  it('simplifies false || x to x', () => {
    const s = new AbstractSyntaxSimplifier();
    assert.equal(s.simplify('false || x'), 'x');
  });

  it('returns empty string unchanged', () => {
    const s = new AbstractSyntaxSimplifier();
    assert.equal(s.simplify(''), '');
  });

  it('counts simplification steps', () => {
    const s = new AbstractSyntaxSimplifier();
    s.simplify('!!x');
    assert.equal(s.stepCount, 1);
  });

  it('records simplification history with rule name', () => {
    const s = new AbstractSyntaxSimplifier();
    s.simplify('x + 0');
    const history = s.getHistory();
    assert.equal(history.length, 1);
    assert.equal(history[0].before, 'x + 0');
    assert.equal(history[0].after, 'x');
    assert.equal(history[0].rule, 'additive-identity');
  });
});
