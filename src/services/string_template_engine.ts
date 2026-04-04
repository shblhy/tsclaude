/**
 * StringTemplateEngine - 字符串模板引擎
 *
 * 支持 {{variable}} 语法和点号访问嵌套属性。
 * 提供一次渲染和预编译两种模式。
 */

type Context = Record<string, unknown>;

export class StringTemplateEngine {
  private readonly pattern = /\{\{([^}]+)\}\}/g;

  /** 渲染模板字符串 */
  render(template: string, context: Context): string {
    return template.replace(this.pattern, (_, path: string) => {
      const value = this.resolvePath(path.trim(), context);
      return value !== undefined ? String(value) : '';
    });
  }

  /** 预编译模板，返回可复用的渲染函数 */
  compile(template: string): (context: Context) => string {
    return (context: Context) => this.render(template, context);
  }

  private resolvePath(path: string, context: Context): unknown {
    return path.split('.').reduce<unknown>((obj, key) => {
      if (obj && typeof obj === 'object') {
        return (obj as Record<string, unknown>)[key];
      }
      return undefined;
    }, context);
  }
}
