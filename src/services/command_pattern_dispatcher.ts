/**
 * CommandPatternDispatcher - 命令模式调度器
 *
 * 实现命令模式（Command Pattern）。
 * 支持命令注册、执行、撤销（Undo）和历史记录管理。
 */

type CommandHandler<P = unknown, R = unknown> = (payload: P) => Promise<R>;
type UndoHandler<P = unknown> = (payload: P) => Promise<void>;

interface CommandEntry<P = unknown> {
  name: string;
  payload: P;
  undo?: UndoHandler<P>;
}

interface CommandDefinition<P = unknown, R = unknown> {
  execute: CommandHandler<P, R>;
  undo?: UndoHandler<P>;
}

export class CommandPatternDispatcher {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private commands = new Map<string, CommandDefinition<any, any>>();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private history: CommandEntry<any>[] = [];

  /** 注册命令处理器（可选撤销处理器） */
  register<P, R>(
    name: string,
    execute: CommandHandler<P, R>,
    undo?: UndoHandler<P>,
  ): void {
    this.commands.set(name, { execute, undo });
  }

  /** 调度执行命令 */
  async dispatch<P, R>(name: string, payload: P): Promise<R> {
    const def = this.commands.get(name);
    if (!def) throw new Error(`Command "${name}" not found`);
    const result = await def.execute(payload);
    this.history.push({ name, payload, undo: def.undo });
    return result as R;
  }

  /** 撤销最后一条命令 */
  async undo(): Promise<void> {
    const last = this.history.pop();
    if (!last || !last.undo) return;
    await last.undo(last.payload);
  }

  /** 获取执行历史 */
  getHistory(): readonly CommandEntry[] {
    return [...this.history];
  }

  /** 清空历史记录 */
  clearHistory(): void {
    this.history = [];
  }
}
