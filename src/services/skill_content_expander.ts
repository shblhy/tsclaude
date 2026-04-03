type Variables = Record<string, string>;

const VAR_RE = /\{(\w+)\}/g;

export class SkillContentExpander {
  expand(template: string, vars: Variables): string {
    return template.replace(VAR_RE, (match, key) => {
      return key in vars ? vars[key] : match;
    });
  }

  hasVariables(template: string): boolean {
    return VAR_RE.test(template);
  }

  extractVariables(template: string): string[] {
    const found = new Set<string>();
    let m: RegExpExecArray | null;
    const re = new RegExp(VAR_RE.source, 'g');
    while ((m = re.exec(template)) !== null) {
      found.add(m[1]);
    }
    return Array.from(found);
  }

  injectContext(template: string, ctx: Partial<Variables> = {}): string {
    const now = new Date();
    const contextVars: Variables = {
      date: now.toISOString().split('T')[0],
      time: now.toTimeString().split(' ')[0],
      cwd: ctx.cwd ?? process.cwd(),
      ...ctx,
    };
    return this.expand(template, contextVars);
  }
}
