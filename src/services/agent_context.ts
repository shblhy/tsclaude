/**
 * 第3层：业务逻辑层 - 代理上下文管理
 *
 * 对应 Claude Code 的 agentContext.ts
 *
 * 核心职责：
 * - 使用 AsyncLocalStorage 跟踪代理身份
 * - 支持子代理和团队成员上下文
 * - 隔离并发代理的执行链
 */

import { AsyncLocalStorage } from 'async_hooks';

export type SubagentContext = {
  agentId: string;
  agentType: 'subagent';
  subagentName?: string;
  parentSessionId?: string;
  isBuiltIn?: boolean;
};

export type AgentContext = SubagentContext;

const storage = new AsyncLocalStorage<AgentContext>();

export function getAgentContext(): AgentContext | undefined {
  return storage.getStore();
}

export function runWithAgentContext<T>(ctx: AgentContext, fn: () => T): T {
  return storage.run(ctx, fn);
}

export function isSubagentContext(ctx: AgentContext | undefined): ctx is SubagentContext {
  return ctx?.agentType === 'subagent';
}
