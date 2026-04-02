/**
 * 第1层：基础设施层 - 错误工具集
 *
 * 对应 Claude Code 的 errors.ts（自包含部分）
 *
 * 核心职责：
 * - AbortError 类（中止操作专用错误）
 * - isAbortError 判断（兼容 DOMException）
 * - toError / errorMessage 类型安全提取
 * - getErrnoCode / isENOENT / getErrnoPath 文件系统错误处理
 * - isFsInaccessible 文件系统不可达判断
 * - shortErrorStack 堆栈截断（节省 token）
 * - hasExactErrorMessage 精确消息匹配
 */

/**
 * 中止操作专用错误
 */
export class AbortError extends Error {
  constructor(message?: string) {
    super(message);
    this.name = 'AbortError';
  }
}

/**
 * 判断是否为中止类错误
 * 兼容 AbortError 实例和 DOMException（name === 'AbortError'）
 */
export function isAbortError(e: unknown): boolean {
  return (
    e instanceof AbortError ||
    (e instanceof Error && e.name === 'AbortError')
  );
}

/**
 * 将未知值转为 Error 实例
 */
export function toError(e: unknown): Error {
  return e instanceof Error ? e : new Error(String(e));
}

/**
 * 从未知值提取字符串消息
 */
export function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/**
 * 提取 errno code（如 'ENOENT', 'EACCES'）
 */
export function getErrnoCode(e: unknown): string | undefined {
  if (e && typeof e === 'object' && 'code' in e && typeof e.code === 'string') {
    return e.code;
  }
  return undefined;
}

/**
 * 判断是否为 ENOENT（文件不存在）
 */
export function isENOENT(e: unknown): boolean {
  return getErrnoCode(e) === 'ENOENT';
}

/**
 * 提取 errno path（触发错误的文件路径）
 */
export function getErrnoPath(e: unknown): string | undefined {
  if (e && typeof e === 'object' && 'path' in e && typeof e.path === 'string') {
    return e.path;
  }
  return undefined;
}

/**
 * 精确消息匹配
 */
export function hasExactErrorMessage(error: unknown, message: string): boolean {
  return error instanceof Error && error.message === message;
}

/**
 * 截断错误堆栈，只保留前 N 帧
 * 用于模型工具输出，避免完整堆栈浪费 token
 */
export function shortErrorStack(e: unknown, maxFrames = 5): string {
  if (!(e instanceof Error)) return String(e);
  if (!e.stack) return e.message;

  const lines = e.stack.split('\n');
  const header = lines[0] ?? e.message;
  const frames = lines.slice(1).filter(l => l.trim().startsWith('at '));
  if (frames.length <= maxFrames) return e.stack;
  return [header, ...frames.slice(0, maxFrames)].join('\n');
}

/**
 * 判断文件系统错误是否为"不可达"类型
 *
 * 覆盖：
 * - ENOENT: 路径不存在
 * - EACCES: 权限拒绝
 * - EPERM: 操作不允许
 * - ENOTDIR: 路径组件不是目录
 * - ELOOP: 符号链接层级过多
 */
export function isFsInaccessible(e: unknown): boolean {
  const code = getErrnoCode(e);
  return (
    code === 'ENOENT' ||
    code === 'EACCES' ||
    code === 'EPERM' ||
    code === 'ENOTDIR' ||
    code === 'ELOOP'
  );
}
