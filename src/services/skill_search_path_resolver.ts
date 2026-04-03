import path from 'node:path';

interface ResolverConfig {
  homeDir: string;
  cwd: string;
}

const BUILTIN_SKILLS: Record<string, string> = {
  commit: 'Help create a well-formatted git commit following conventional commits.',
  pr: 'Help create a GitHub Pull Request with a clear title and description.',
  'review-pr': 'Review a Pull Request, analyzing code quality, security, and performance.',
};

export class SkillSearchPathResolver {
  private homeDir: string;
  private cwd: string;

  constructor(config: ResolverConfig) {
    this.homeDir = config.homeDir;
    this.cwd = config.cwd;
  }

  getPaths(skillName: string): string[] {
    const name = this.normalizeSkillName(skillName);
    return [
      path.join(this.cwd, '.claude', 'skills', name, 'skill.md'),
      path.join(this.homeDir, '.claude', 'skills', name, 'skill.md'),
      path.join(this.cwd, '.claude', 'skills', `${name}.md`),
      path.join(this.homeDir, '.claude', 'skills', `${name}.md`),
    ];
  }

  isBuiltin(skillName: string): boolean {
    return Object.prototype.hasOwnProperty.call(BUILTIN_SKILLS, this.normalizeSkillName(skillName));
  }

  getBuiltinContent(skillName: string): string | null {
    const name = this.normalizeSkillName(skillName);
    return BUILTIN_SKILLS[name] ?? null;
  }

  normalizeSkillName(skillName: string): string {
    return skillName.startsWith('/') ? skillName.slice(1) : skillName;
  }
}
