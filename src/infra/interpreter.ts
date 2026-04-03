/**
 * 第1层：基础设施层 - Interpreter
 *
 * 核心职责：
 * - 解释器模式
 * - 定义语法和解释规则
 */

export class Interpreter<T> {
  private operations = new Map<string, (...args: any[]) => T>();

  define(name: string, fn: (...args: any[]) => T): void {
    this.operations.set(name, fn);
  }

  eval(name: string, ...args: any[]): T {
    const fn = this.operations.get(name);
    if (!fn) throw new Error(`Operation ${name} not defined`);
    return fn(...args);
  }
}
