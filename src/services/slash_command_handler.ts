export interface CommandResult {
  name: string;
  args: string[];
  output: string;
}

export interface ParsedCommand {
  name: string;
  args: string[];
}

type CommandFn = (args: string[]) => Promise<string>;

export class SlashCommandHandler {
  private commands = new Map<string, CommandFn>();

  isSlashCommand(input: string): boolean {
    return input.startsWith("/");
  }

  parse(input: string): ParsedCommand | null {
    if (!this.isSlashCommand(input)) return null;
    const parts = input.slice(1).trim().split(/\s+/);
    const name = parts[0];
    const args = parts.slice(1).filter(a => a.length > 0);
    return { name, args };
  }

  register(name: string, fn: CommandFn): void {
    this.commands.set(name, fn);
  }

  unregister(name: string): void {
    this.commands.delete(name);
  }

  async execute(input: string): Promise<CommandResult | null> {
    const parsed = this.parse(input);
    if (!parsed) return null;
    const fn = this.commands.get(parsed.name);
    if (!fn) return null;
    const output = await fn(parsed.args);
    return { name: parsed.name, args: parsed.args, output };
  }

  registeredCommands(): string[] {
    return [...this.commands.keys()];
  }

  commandCount(): number {
    return this.commands.size;
  }

  completions(prefix: string): string[] {
    const trimmed = prefix.startsWith("/") ? prefix.slice(1) : prefix;
    return [...this.commands.keys()].filter(name =>
      name.startsWith(trimmed.toLowerCase())
    );
  }
}
