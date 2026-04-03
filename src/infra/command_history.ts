/**
 * 第1层：基础设施层 - CommandHistory
 *
 * 核心职责：
 * - 管理命令历史
 * - 支持撤销/重做操作
 * - 限制历史记录大小
 */

interface Command {
  execute: () => void;
  undo: () => void;
}

export class CommandHistory {
  private undoStack: Command[] = [];
  private redoStack: Command[] = [];
  private maxSize: number;

  constructor(maxSize: number = 100) {
    this.maxSize = maxSize;
  }

  execute(executeAction: () => void, undoAction: () => void): void {
    executeAction();

    const command: Command = {
      execute: executeAction,
      undo: undoAction,
    };

    this.undoStack.push(command);
    if (this.undoStack.length > this.maxSize) {
      this.undoStack.shift();
    }

    this.redoStack = [];
  }

  undo(): void {
    const command = this.undoStack.pop();
    if (command) {
      command.undo();
      this.redoStack.push(command);
    }
  }

  redo(): void {
    const command = this.redoStack.pop();
    if (command) {
      command.execute();
      this.undoStack.push(command);
    }
  }

  canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  clear(): void {
    this.undoStack = [];
    this.redoStack = [];
  }
}
