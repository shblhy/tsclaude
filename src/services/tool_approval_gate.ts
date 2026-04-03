/**
 * ToolApprovalGate - 工具调用审批门
 *
 * 管理工具调用的人工审批流程，支持单个审批/拒绝和批量操作。
 * 对应 Claude Code 中权限提示对话框的决策记录逻辑。
 */

export interface ToolCallRequest {
  id: string;
  toolName: string;
  input: Record<string, unknown>;
}

export interface DenialRecord {
  id: string;
  toolName: string;
  reason: string;
}

export interface ApprovalStats {
  approved: number;
  denied: number;
  pending: number;
}

export class ToolApprovalGate {
  private pending: Map<string, ToolCallRequest> = new Map();
  private approved: Set<string> = new Set();
  private denialMap: Map<string, DenialRecord> = new Map();

  /** 将工具调用请求加入等待审批队列 */
  enqueue(request: ToolCallRequest): void {
    this.pending.set(request.id, request);
  }

  /** 批准单个调用 */
  approve(id: string): void {
    const req = this.pending.get(id);
    if (req) {
      this.pending.delete(id);
      this.approved.add(id);
    }
  }

  /** 拒绝单个调用，记录原因 */
  deny(id: string, reason: string): void {
    const req = this.pending.get(id);
    if (req) {
      this.pending.delete(id);
      this.denialMap.set(id, { id, toolName: req.toolName, reason });
    }
  }

  /** 批准所有待审批调用 */
  approveAll(): void {
    for (const id of Array.from(this.pending.keys())) {
      this.approve(id);
    }
  }

  /** 拒绝所有待审批调用 */
  denyAll(reason: string): void {
    for (const id of Array.from(this.pending.keys())) {
      this.deny(id, reason);
    }
  }

  /** 是否已审批通过 */
  isApproved(id: string): boolean {
    return this.approved.has(id);
  }

  /** 是否已被拒绝 */
  isDenied(id: string): boolean {
    return this.denialMap.has(id);
  }

  /** 待审批队列大小 */
  pendingCount(): number {
    return this.pending.size;
  }

  /** 获取所有待审批请求列表 */
  pendingCalls(): ToolCallRequest[] {
    return Array.from(this.pending.values());
  }

  /** 获取所有拒绝记录 */
  denials(): DenialRecord[] {
    return Array.from(this.denialMap.values());
  }

  /** 统计信息 */
  stats(): ApprovalStats {
    return {
      approved: this.approved.size,
      denied: this.denialMap.size,
      pending: this.pending.size,
    };
  }
}
