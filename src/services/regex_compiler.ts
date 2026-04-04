/**
 * RegexCompiler - 正则表达式编译器封装
 *
 * 封装 JavaScript 原生正则，提供更友好的 API：
 * - 延迟编译（首次使用时编译）
 * - 统一的 test/exec/findAll/replace 接口
 * - 编译缓存避免重复创建
 */

export class RegexCompiler {
  private readonly _source: string;
  private readonly _flags: string;
  private _compiled: RegExp | null = null;

  constructor(pattern: string, flags = "") {
    this._source = pattern;
    this._flags = flags;
  }

  get source(): string {
    return this._source;
  }

  private get compiled(): RegExp {
    if (!this._compiled) {
      this._compiled = new RegExp(this._source, this._flags);
    }
    // Reset lastIndex for global regexps between calls
    this._compiled.lastIndex = 0;
    return this._compiled;
  }

  test(input: string): boolean {
    return this.compiled.test(input);
  }

  exec(input: string): RegExpExecArray | null {
    return this.compiled.exec(input);
  }

  findAll(input: string): string[] {
    const re = new RegExp(this._source, this._flags.includes("g") ? this._flags : this._flags + "g");
    const results: string[] = [];
    let m: RegExpExecArray | null;
    while ((m = re.exec(input)) !== null) {
      results.push(m[0]);
    }
    return results;
  }

  replace(input: string, replacement: string): string {
    const re = new RegExp(this._source, this._flags);
    return input.replace(re, replacement);
  }
}
