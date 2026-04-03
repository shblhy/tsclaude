/**
 * SlashCommandRegistry - Slash 命令注册与分发中心
 *
 * 对应 Claude Code 的 commands/ 目录统一管理机制
 */

export type SlashCommandDef = {
  name: string;
  description: string;
  aliases: string[];
  isEnabled: () => boolean;
  execute: (args: string) => Promise<string>;
};

export class SlashCommandRegistry {
  private readonly _commands = new Map<string, SlashCommandDef>();

  register(cmd: SlashCommandDef): void {
    this._commands.set(cmd.name, cmd);
  }

  registerMany(cmds: SlashCommandDef[]): void {
    for (const cmd of cmds) this.register(cmd);
  }

  /** 按名称或别名查找已启用的命令 */
  find(nameOrAlias: string): SlashCommandDef | null {
    // 直接名称匹配
    const direct = this._commands.get(nameOrAlias);
    if (direct?.isEnabled()) return direct;

    // 别名匹配
    for (const cmd of this._commands.values()) {
      if (cmd.aliases.includes(nameOrAlias) && cmd.isEnabled()) return cmd;
    }
    return null;
  }

  listEnabled(): SlashCommandDef[] {
    return [...this._commands.values()].filter(c => c.isEnabled());
  }

  listAll(): SlashCommandDef[] {
    return [...this._commands.values()];
  }

  async execute(nameOrAlias: string, args: string): Promise<string> {
    const cmd = this.find(nameOrAlias);
    if (!cmd) throw new Error(`Command '${nameOrAlias}' not found`);
    return cmd.execute(args);
  }
}
