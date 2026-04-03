const VARIABLE_RE = /\{\{([^}|]+)(?:\|([^}]*))?\}\}/g;

export class TemplateVariableResolver {
  private vars: Map<string, string>;

  constructor(initial: Record<string, string> = {}) {
    this.vars = new Map(Object.entries(initial));
  }

  set(key: string, value: string): void {
    this.vars.set(key, value);
  }

  delete(key: string): void {
    this.vars.delete(key);
  }

  has(key: string): boolean {
    return this.vars.has(key);
  }

  variableCount(): number {
    return this.vars.size;
  }

  resolve(template: string): string {
    return template.replace(VARIABLE_RE, (match, name: string, defaultVal?: string) => {
      const key = name.trim();
      if (this.vars.has(key)) return this.vars.get(key)!;
      if (defaultVal !== undefined) return defaultVal;
      return match;
    });
  }

  resolveAll(templates: string[]): string[] {
    return templates.map(t => this.resolve(t));
  }

  missingVariables(template: string): string[] {
    const missing = new Set<string>();
    for (const match of template.matchAll(new RegExp(VARIABLE_RE.source, "g"))) {
      const key = match[1].trim();
      if (!this.vars.has(key) && match[2] === undefined) {
        missing.add(key);
      }
    }
    return [...missing];
  }
}
