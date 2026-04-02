export class Template {
  static render(template: string, data: Record<string, any>, escape: boolean = false): string {
    return template.replace(/\{\{([^}]+)\}\}/g, (_, key) => {
      const value = this.getValue(data, key.trim());
      const result = value !== undefined ? String(value) : '';
      return escape ? this.escapeHTML(result) : result;
    });
  }

  static compile(template: string): (data: Record<string, any>) => string {
    return (data: Record<string, any>) => this.render(template, data);
  }

  private static getValue(obj: any, path: string): any {
    const keys = path.split('.');
    let result = obj;
    for (const key of keys) {
      result = result?.[key];
      if (result === undefined) return undefined;
    }
    return result;
  }

  private static escapeHTML(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }
}
