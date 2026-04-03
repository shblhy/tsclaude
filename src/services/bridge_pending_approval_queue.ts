/**
 * BridgePendingApprovalQueue - Bridge 待审批工具调用队列
 *
 * 管理从 Bridge（remote/claude.ai 端）发来的需要本地确认的工具调用请求，
 * 以 FIFO 顺序维护队列，支持按 id 查找/删除和按 sessionId 过滤。
 * 对应 Claude Code Bridge 系统中权限对话框的请求缓冲逻辑。
 */

export interface BridgeApprovalRequest {
  /** 全局唯一请求 id */
  id: string;
  /** 工具名称 */
  toolName: string;
  /** 工具调用参数 */
  input: Record<string, unknown>;
  /** 来源会话 id */
  sessionId: string;
}

export class BridgePendingApprovalQueue {
  private queue: BridgeApprovalRequest[] = [];

  /** 入队 */
  enqueue(request: BridgeApprovalRequest): void {
    this.queue.push(request);
  }

  /** 查看队首元素（不出队） */
  peek(): BridgeApprovalRequest | null {
    return this.queue[0] ?? null;
  }

  /** 出队并返回队首元素 */
  dequeue(): BridgeApprovalRequest | null {
    return this.queue.shift() ?? null;
  }

  /** 按 id 查找，不存在返回 null */
  findById(id: string): BridgeApprovalRequest | null {
    return this.queue.find(r => r.id === id) ?? null;
  }

  /** 按 id 删除 */
  removeById(id: string): void {
    const idx = this.queue.findIndex(r => r.id === id);
    if (idx !== -1) this.queue.splice(idx, 1);
  }

  /** 按会话 id 返回所有关联请求 */
  listBySession(sessionId: string): BridgeApprovalRequest[] {
    return this.queue.filter(r => r.sessionId === sessionId);
  }

  /** 队列大小 */
  size(): number {
    return this.queue.length;
  }

  /** 清空队列 */
  clear(): void {
    this.queue = [];
  }
}
