export class SkillTriggerMatcher {
  private skillTriggers = new Map<string, string[]>();

  register(skillName: string, triggers: string[]): void {
    this.skillTriggers.set(skillName, triggers);
  }

  unregister(skillName: string): void {
    this.skillTriggers.delete(skillName);
  }

  matches(input: string, skillName: string): boolean {
    const triggers = this.skillTriggers.get(skillName) ?? [];
    const command = input.split(/\s+/)[0].toLowerCase();
    return triggers.some(t => t.toLowerCase() === command);
  }

  findSkill(input: string): string | null {
    const command = input.split(/\s+/)[0].toLowerCase();
    for (const [skillName, triggers] of this.skillTriggers) {
      if (triggers.some(t => t.toLowerCase() === command)) {
        return skillName;
      }
    }
    return null;
  }

  extractArgs(input: string): string {
    const parts = input.split(/\s+/);
    return parts.slice(1).join(' ').trim();
  }

  isSlashCommand(input: string): boolean {
    return input.startsWith('/') && input.length > 1;
  }

  listTriggers(skillName: string): string[] {
    return this.skillTriggers.get(skillName) ?? [];
  }
}
