/**
 * 第1层：基础设施层 - Command
 *
 * 核心职责：
 * - 命令模式实现
 * - 封装操作为对象
 * - 支持撤销操作
 * - 用于实现撤销/重做功能
 */

export class Command {
  private executeAction: () => void;
  private undoAction?: () => void;

  constructor(executeAction: () => void, undoAction?: () => void) {
    this.executeAction = executeAction;
    this.undoAction = undoAction;
  }

  execute(): void {
    this.executeAction();
  }

  undo(): void {
    if (this.undoAction) {
      this.undoAction();
    }
  }
}
