/**
 * StringTemplate - 字符串模板
 *
 * 支持 {{变量名}} 语法的简单字符串模板引擎。
 */
export class StringTemplate {
  private template: string;

  constructor(template: string) {
    this.template = template;
  }

  render(variables: Record<string, string | number>): string {
    return this.template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      return key in variables ? String(variables[key]) : match;
    });
  }

  static compile(template: string): (vars: Record<string, string | number>) => string {
    const tpl = new StringTemplate(template);
    return (vars) => tpl.render(vars);
  }
}
