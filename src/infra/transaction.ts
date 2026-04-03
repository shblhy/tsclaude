/**
 * 第1层：基础设施层 - Transaction
 *
 * 核心职责：
 * - 事务管理
 * - 操作提交/回滚
 * - 支持嵌套事务
 */

type Operation = () => Promise<void>;

export class Transaction {
  private operations: Array<{ execute: Operation; rollback: Operation }> = [];
  private executed: Operation[] = [];

  add(execute: Operation, rollback: Operation): void {
    this.operations.push({ execute, rollback });
  }

  addNested(tx: Transaction): void {
    this.add(
      async () => await tx.commit(),
      async () => await tx.rollback()
    );
  }

  async commit(): Promise<void> {
    try {
      for (const op of this.operations) {
        await op.execute();
        this.executed.push(op.rollback);
      }
    } catch (err) {
      await this.rollback();
      throw err;
    }
  }

  async rollback(): Promise<void> {
    for (const rb of this.executed.reverse()) {
      await rb();
    }
    this.executed = [];
  }
}
