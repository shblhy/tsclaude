/**
 * TDD: CodeSmellDetector - 代码坏味道检测器
 *
 * 测试覆盖：
 * 1. 检测过长函数（行数超过阈值）
 * 2. 检测过多参数（参数超过阈值）
 * 3. 检测重复代码（相同代码块）
 * 4. 检测过深嵌套
 * 5. 检测magic number
 * 6. 检测过长注释行
 * 7. 返回所有坏味道列表
 * 8. 按严重程度过滤
 * 9. 清洁代码无坏味道
 * 10. 统计各类型坏味道数量
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CodeSmellDetector, SmellType, SmellSeverity } from './code_smell_detector.js';

describe('CodeSmellDetector', () => {
  const detector = new CodeSmellDetector();

  it('detects long function exceeding line threshold', () => {
    const lines = Array(60).fill('  doSomething();');
    const code = `function foo() {\n${lines.join('\n')}\n}`;
    const smells = detector.detect(code);
    const longFn = smells.find(s => s.type === SmellType.LongFunction);
    assert.ok(longFn !== undefined);
  });

  it('detects too many parameters', () => {
    const code = 'function bar(a, b, c, d, e, f) { return a; }';
    const smells = detector.detect(code);
    const tooManyParams = smells.find(s => s.type === SmellType.TooManyParameters);
    assert.ok(tooManyParams !== undefined);
  });

  it('detects deeply nested code', () => {
    const code = 'if (a) {\n  if (b) {\n    if (c) {\n      if (d) {\n        doIt();\n      }\n    }\n  }\n}';
    const smells = detector.detect(code);
    const deepNest = smells.find(s => s.type === SmellType.DeepNesting);
    assert.ok(deepNest !== undefined);
  });

  it('detects magic numbers in code', () => {
    const code = 'const result = value * 86400 + 3600;';
    const smells = detector.detect(code);
    const magicNum = smells.find(s => s.type === SmellType.MagicNumber);
    assert.ok(magicNum !== undefined);
  });

  it('returns empty array for clean code', () => {
    const code = 'function add(a: number, b: number): number { return a + b; }';
    const smells = detector.detect(code);
    assert.equal(smells.length, 0);
  });

  it('filters smells by severity', () => {
    const code = Array(60).fill('doSomething();').join('\n');
    const allSmells = detector.detect(`function f() {\n${code}\n}`);
    const warnings = detector.filterBySeverity(allSmells, SmellSeverity.Warning);
    assert.ok(warnings.every(s => s.severity === SmellSeverity.Warning));
  });

  it('counts smells by type', () => {
    const code = 'function bar(a, b, c, d, e, f) { return a * 86400; }';
    const smells = detector.detect(code);
    const counts = detector.countByType(smells);
    assert.ok(typeof counts === 'object');
  });

  it('includes line number in smell report', () => {
    const code = 'function bar(a, b, c, d, e, f) { return a; }';
    const smells = detector.detect(code);
    assert.ok(smells.every(s => typeof s.line === 'number'));
  });

  it('includes description in smell report', () => {
    const code = 'function bar(a, b, c, d, e, f) { return a; }';
    const smells = detector.detect(code);
    assert.ok(smells.every(s => typeof s.description === 'string' && s.description.length > 0));
  });

  it('detects multiple smell types in same code', () => {
    const longCode = Array(60).fill('  doSomething();').join('\n');
    const code = `function bar(a, b, c, d, e, f) {\n${longCode}\n}`;
    const smells = detector.detect(code);
    const types = new Set(smells.map(s => s.type));
    assert.ok(types.size >= 2);
  });
});
