/**
 * CommandPattern
 *
 * 对应 Claude Code 操作历史管理能力的命令模式实现。
 * 将操作封装为命令对象，支持 undo/redo 历史栈管理。
 */

export interface Command {
  execute(): void;
  undo(): void;
}

/** 工厂函数：从 execute/undo 函数创建命令对象 */
export function createCommand(executeFn: () => void, undoFn: () => void): Command {
  return {
    execute: executeFn,
    undo: undoFn,
  };
}

export class CommandInvoker {
  private readonly undoStack: Command[] = [];
  private readonly redoStack: Command[] = [];

  execute(command: Command): void {
    command.execute();
    this.undoStack.push(command);
    // 执行新命令时清空 redo 栈
    this.redoStack.length = 0;
  }

  undo(): void {
    const command = this.undoStack.pop();
    if (!command) return;
    command.undo();
    this.redoStack.push(command);
  }

  redo(): void {
    const command = this.redoStack.pop();
    if (!command) return;
    command.execute();
    this.undoStack.push(command);
  }

  get historySize(): number {
    return this.undoStack.length;
  }
}
