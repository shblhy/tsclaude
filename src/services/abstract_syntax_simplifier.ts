/**
 * AbstractSyntaxSimplifier - 抽象语法简化器
 *
 * 对表达式进行规则化简化，包括：
 * - 去除冗余括号
 * - 双重否定消除
 * - 恒等式简化（x+0, x*1, x*0等）
 * - 逻辑短路简化
 */

export interface SimplificationStep {
  before: string;
  after: string;
  rule: string;
}

export class AbstractSyntaxSimplifier {
  private history: SimplificationStep[] = [];

  get stepCount(): number {
    return this.history.length;
  }

  getHistory(): SimplificationStep[] {
    return [...this.history];
  }

  simplify(expr: string): string {
    if (!expr) return expr;

    let result = expr;

    // 去除最外层冗余括号 ((x)) -> x
    const nested = result.match(/^\(\(([^()]*)\)\)$/);
    if (nested) {
      const after = nested[1];
      this.history.push({ before: result, after, rule: 'nested-parens' });
      result = after;
    }

    // 去除简单外层括号 (a + b) -> a + b (仅当整体被包围且内部无运算符优先级问题)
    const outerParens = result.match(/^\(([^()]+)\)$/);
    if (outerParens && !result.match(/^\([^()]*[+\-][^()]*\)\s*[*\/]/)) {
      // 检查括号内没有乘法/除法运算符需要保护
      const inner = outerParens[1];
      if (!inner.match(/[*\/]/)) {
        const after = inner;
        this.history.push({ before: result, after, rule: 'redundant-parens' });
        result = after;
      }
    }

    // 双重否定 !!x -> x
    if (result.startsWith('!!')) {
      const after = result.slice(2);
      this.history.push({ before: result, after, rule: 'double-negation' });
      result = after;
    }

    // x + 0 -> x
    const addZero = result.match(/^(.+)\s*\+\s*0$/);
    if (addZero) {
      const after = addZero[1].trim();
      this.history.push({ before: result, after, rule: 'additive-identity' });
      result = after;
    }

    // 0 + x -> x
    const zeroAdd = result.match(/^0\s*\+\s*(.+)$/);
    if (zeroAdd) {
      const after = zeroAdd[1].trim();
      this.history.push({ before: result, after, rule: 'additive-identity' });
      result = after;
    }

    // x * 1 -> x
    const mulOne = result.match(/^(.+)\s*\*\s*1$/);
    if (mulOne) {
      const after = mulOne[1].trim();
      this.history.push({ before: result, after, rule: 'multiplicative-identity' });
      result = after;
    }

    // x * 0 -> 0
    const mulZero = result.match(/^(.+)\s*\*\s*0$/) || result.match(/^0\s*\*\s*(.+)$/);
    if (mulZero && result.includes('*') && (result.endsWith('* 0') || result.endsWith('*0') || result.startsWith('0 *') || result.startsWith('0*'))) {
      this.history.push({ before: result, after: '0', rule: 'zero-product' });
      result = '0';
    }

    // true && x -> x
    const trueAnd = result.match(/^true\s*&&\s*(.+)$/);
    if (trueAnd) {
      const after = trueAnd[1].trim();
      this.history.push({ before: result, after, rule: 'true-and' });
      result = after;
    }

    // false || x -> x
    const falseOr = result.match(/^false\s*\|\|\s*(.+)$/);
    if (falseOr) {
      const after = falseOr[1].trim();
      this.history.push({ before: result, after, rule: 'false-or' });
      result = after;
    }

    return result;
  }
}
