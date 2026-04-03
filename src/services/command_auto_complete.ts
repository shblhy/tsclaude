/**
 * CommandAutoComplete - 命令自动补全引擎
 *
 * 对应 Claude Code 的 Tab 补全逻辑：
 * 精确 > 前缀 > 包含子串，结果带 / 前缀
 */

type CommandAutoCompleteOptions = {
  maxResults?: number;
};

export class CommandAutoComplete {
  private _commands: string[] = [];
  private readonly _maxResults: number;

  constructor(opts: CommandAutoCompleteOptions = {}) {
    this._maxResults = opts.maxResults ?? Infinity;
  }

  registerCommands(commands: string[]): void {
    for (const cmd of commands) {
      if (!this._commands.includes(cmd)) {
        this._commands.push(cmd);
      }
    }
  }

  complete(input: string): string[] {
    if (!input.startsWith('/')) return [];

    const query = input.slice(1).toLowerCase();

    // Bare slash → return all
    if (query === '') {
      return this._commands
        .slice(0, this._maxResults)
        .map(c => `/${c}`);
    }

    const exact: string[] = [];
    const prefix: string[] = [];
    const contains: string[] = [];

    for (const cmd of this._commands) {
      const lower = cmd.toLowerCase();
      if (lower === query) {
        exact.push(cmd);
      } else if (lower.startsWith(query)) {
        prefix.push(cmd);
      } else if (lower.includes(query)) {
        contains.push(cmd);
      }
    }

    const ordered = [...exact, ...prefix, ...contains];
    return ordered.slice(0, this._maxResults).map(c => `/${c}`);
  }
}
