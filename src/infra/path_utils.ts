/**
 * 第1层：基础设施层 - 路径安全工具
 *
 * 对应 Claude Code 的 path.ts（自包含部分）
 *
 * 核心职责：
 * - containsPathTraversal: 检测目录遍历攻击
 * - expandPath: 展开波浪号、解析相对路径
 * - normalizePathForConfigKey: 规范化配置键路径
 * - toRelativePath: 绝对路径转相对路径
 */

import { homedir } from 'os';
import { isAbsolute, join, normalize, relative, resolve } from 'path';

/**
 * 检测路径是否包含目录遍历（../ 或 ..\）
 */
export function containsPathTraversal(path: string): boolean {
  return /(?:^|[\\/])\.\.(?:[\\/]|$)/.test(path);
}

/**
 * 展开路径中的波浪号（~），解析为绝对路径
 *
 * - ~ → 用户主目录
 * - ~/path → 主目录下的路径
 * - 绝对路径 → 规范化后返回
 * - 相对路径 → 相对 baseDir 解析
 * - 空路径 → 返回 baseDir
 *
 * @param path 要展开的路径
 * @param baseDir 解析相对路径的基础目录（默认 process.cwd()）
 */
export function expandPath(path: string, baseDir?: string): string {
  const actualBaseDir = baseDir ?? process.cwd();

  if (typeof path !== 'string') {
    throw new TypeError(`Path must be a string, received ${typeof path}`);
  }

  if (typeof actualBaseDir !== 'string') {
    throw new TypeError(
      `Base directory must be a string, received ${typeof actualBaseDir}`,
    );
  }

  // 安全检查：null 字节
  if (path.includes('\0') || actualBaseDir.includes('\0')) {
    throw new Error('Path contains null bytes');
  }

  const trimmedPath = path.trim();
  if (!trimmedPath) {
    return normalize(actualBaseDir).normalize('NFC');
  }

  // 主目录展开
  if (trimmedPath === '~') {
    return homedir().normalize('NFC');
  }

  if (trimmedPath.startsWith('~/')) {
    return join(homedir(), trimmedPath.slice(2)).normalize('NFC');
  }

  // 绝对路径
  if (isAbsolute(trimmedPath)) {
    return normalize(trimmedPath).normalize('NFC');
  }

  // 相对路径
  return resolve(actualBaseDir, trimmedPath).normalize('NFC');
}

/**
 * 绝对路径转相对路径（相对 cwd）
 * 如果相对路径以 .. 开头（在 cwd 外），返回原始绝对路径
 */
export function toRelativePath(absolutePath: string, cwd: string): string {
  const relativePath = relative(cwd, absolutePath);
  return relativePath.startsWith('..') ? absolutePath : relativePath;
}

/**
 * 规范化路径用于 JSON 配置键
 * 在 Windows 上统一反斜杠为正斜杠
 */
export function normalizePathForConfigKey(path: string): string {
  const normalized = normalize(path);
  return normalized.replace(/\\/g, '/');
}
