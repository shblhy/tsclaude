/**
 * 第1层：基础设施层 - AbortController 工具
 *
 * 对应 Claude Code 的 abortController.ts
 *
 * 核心职责：
 * - 创建带监听器上限的 AbortController（防止 MaxListenersExceededWarning）
 * - 创建内存安全的父子 AbortController（WeakRef 防泄漏）
 *   - 父 abort → 子 abort
 *   - 子 abort ≠ 父 abort
 *   - 废弃的子可被 GC
 */

import { setMaxListeners } from 'events';

const DEFAULT_MAX_LISTENERS = 50;

/**
 * 创建带监听器上限的 AbortController
 */
export function createAbortController(
  maxListeners: number = DEFAULT_MAX_LISTENERS,
): AbortController {
  const controller = new AbortController();
  setMaxListeners(maxListeners, controller.signal);
  return controller;
}

/**
 * 父 abort 传播到子（WeakRef 绑定）
 */
function propagateAbort(
  this: WeakRef<AbortController>,
  weakChild: WeakRef<AbortController>,
): void {
  const parent = this.deref();
  weakChild.deref()?.abort(parent?.signal.reason);
}

/**
 * 从父 signal 移除 abort 处理器（WeakRef 绑定）
 */
function removeAbortHandler(
  this: WeakRef<AbortController>,
  weakHandler: WeakRef<(...args: unknown[]) => void>,
): void {
  const parent = this.deref();
  const handler = weakHandler.deref();
  if (parent && handler) {
    parent.signal.removeEventListener('abort', handler);
  }
}

/**
 * 创建子 AbortController
 *
 * 父 abort 时子自动 abort，子 abort 不影响父。
 * 使用 WeakRef 确保内存安全：
 * - 废弃的子可被 GC
 * - 子 abort 时自动从父移除监听器
 */
export function createChildAbortController(
  parent: AbortController,
  maxListeners?: number,
): AbortController {
  const child = createAbortController(maxListeners);

  // 快速路径：父已中止
  if (parent.signal.aborted) {
    child.abort(parent.signal.reason);
    return child;
  }

  const weakChild = new WeakRef(child);
  const weakParent = new WeakRef(parent);
  const handler = propagateAbort.bind(weakParent, weakChild);

  parent.signal.addEventListener('abort', handler, { once: true });

  // 子 abort 时清理父的监听器
  child.signal.addEventListener(
    'abort',
    removeAbortHandler.bind(weakParent, new WeakRef(handler)),
    { once: true },
  );

  return child;
}
