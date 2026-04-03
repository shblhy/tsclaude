/**
 * 第3层：业务逻辑层 - 权限冒泡处理器
 *
 * 核心职责：
 * - 将子代理的权限请求冒泡到父级
 * - 跟踪待处理的权限请求
 * - 返回授权结果
 */

export interface PermissionRequest {
  action: string;
  resource: string;
  agentId: string;
}

export interface PermissionResponse {
  granted: boolean;
  reason?: string;
}

type PermissionHandler = (req: PermissionRequest) => Promise<PermissionResponse>;

export class PermissionBubbler {
  private handler?: PermissionHandler;
  private pending = new Set<string>();

  setHandler(handler: PermissionHandler): void {
    this.handler = handler;
  }

  async request(req: PermissionRequest): Promise<PermissionResponse> {
    if (!this.handler) {
      return { granted: false, reason: 'No handler set' };
    }

    const key = `${req.agentId}:${req.action}:${req.resource}`;
    this.pending.add(key);

    try {
      return await this.handler(req);
    } finally {
      this.pending.delete(key);
    }
  }

  hasPending(): boolean {
    return this.pending.size > 0;
  }
}
