/**
 * TemplateVariableSubstitutor - 模板变量替换器
 *
 * 将模板字符串中的 {{variable}} 占位符替换为实际值，
 * 支持提取变量列表和检测未解析变量。
 */
export class TemplateVariableSubstitutor {
  substitute(template: string, variables: Record<string, unknown>): string {
    return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      if (key in variables) {
        return String(variables[key]);
      }
      return match;
    });
  }

  extractVariables(template: string): string[] {
    const matches: string[] = [];
    const regex = /\{\{(\w+)\}\}/g;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(template)) !== null) {
      matches.push(match[1]);
    }
    return matches;
  }

  hasUnresolvedVariables(text: string): boolean {
    return /\{\{\w+\}\}/.test(text);
  }
}
