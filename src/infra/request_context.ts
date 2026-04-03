import { AsyncLocalStorage } from 'async_hooks'

export type RequestContext = {
  requestId: string
  timestamp: number
  parentRequestId?: string
  metadata?: Record<string, unknown>
}

const storage = new AsyncLocalStorage<RequestContext>()

export function getRequestContext(): RequestContext | undefined {
  return storage.getStore()
}

export function runWithRequestContext<T>(context: RequestContext, fn: () => T): T {
  return storage.run(context, fn)
}
