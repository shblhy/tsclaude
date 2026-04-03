import { AsyncLocalStorage } from 'async_hooks'

export type SubagentContext = {
  agentId: string
  agentType: 'subagent'
  subagentName?: string
  parentSessionId?: string
}

export type TeammateContext = {
  agentId: string
  agentType: 'teammate'
  agentName: string
  teamName: string
  parentSessionId: string
}

export type AgentContext = SubagentContext | TeammateContext

const storage = new AsyncLocalStorage<AgentContext>()

export function getAgentContext(): AgentContext | undefined {
  return storage.getStore()
}

export function runWithAgentContext<T>(context: AgentContext, fn: () => T): T {
  return storage.run(context, fn)
}
