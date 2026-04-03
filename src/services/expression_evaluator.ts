/**
 * ExpressionEvaluator - 简单数学表达式求值器
 *
 * 支持：
 * - 四则运算（+、-、*、/）
 * - 括号优先级
 * - 变量绑定
 * - 一元负号
 */

export class ExpressionEvaluator {
  private variables = new Map<string, number>();

  /** 设置变量 */
  setVariable(name: string, value: number): void {
    this.variables.set(name, value);
  }

  /** 批量设置变量 */
  setVariables(vars: Record<string, number>): void {
    for (const [k, v] of Object.entries(vars)) {
      this.variables.set(k, v);
    }
  }

  /** 求值表达式字符串 */
  evaluate(expr: string): number {
    this.pos = 0;
    this.input = expr.replace(/\s+/g, "");
    const result = this.parseExpr();
    if (this.pos !== this.input.length) {
      throw new Error(`Unexpected character at position ${this.pos}: ${this.input[this.pos]}`);
    }
    return result;
  }

  private input = "";
  private pos = 0;

  private parseExpr(): number {
    let left = this.parseTerm();
    while (this.pos < this.input.length) {
      const ch = this.input[this.pos];
      if (ch === "+") { this.pos++; left += this.parseTerm(); }
      else if (ch === "-") { this.pos++; left -= this.parseTerm(); }
      else break;
    }
    return left;
  }

  private parseTerm(): number {
    let left = this.parseFactor();
    while (this.pos < this.input.length) {
      const ch = this.input[this.pos];
      if (ch === "*") { this.pos++; left *= this.parseFactor(); }
      else if (ch === "/") {
        this.pos++;
        const divisor = this.parseFactor();
        if (divisor === 0) throw new Error("Division by zero");
        left /= divisor;
      }
      else break;
    }
    return left;
  }

  private parseFactor(): number {
    if (this.pos >= this.input.length) throw new Error("Unexpected end of expression");
    const ch = this.input[this.pos];

    if (ch === "(") {
      this.pos++;
      const val = this.parseExpr();
      if (this.input[this.pos] !== ")") throw new Error("Expected )");
      this.pos++;
      return val;
    }

    if (ch === "-") {
      this.pos++;
      return -this.parseFactor();
    }

    if (/[0-9.]/.test(ch)) {
      let numStr = "";
      while (this.pos < this.input.length && /[0-9.]/.test(this.input[this.pos])) {
        numStr += this.input[this.pos++];
      }
      return parseFloat(numStr);
    }

    if (/[a-zA-Z_]/.test(ch)) {
      let name = "";
      while (this.pos < this.input.length && /[a-zA-Z0-9_]/.test(this.input[this.pos])) {
        name += this.input[this.pos++];
      }
      if (!this.variables.has(name)) throw new Error(`Unknown variable: ${name}`);
      return this.variables.get(name)!;
    }

    throw new Error(`Unexpected character: ${ch}`);
  }
}
