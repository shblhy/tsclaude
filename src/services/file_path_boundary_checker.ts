/**
 * 第3层：业务逻辑层 - FilePathBoundaryChecker
 *
 * 核心职责：
 * - 检查文件路径是否在允许的根目录范围内
 * - 防止路径遍历攻击（../ 类型）
 * - 支持 allowList 白名单和 denyList 黑名单
 */

import * as path from 'path';

export type DenyReason = 'outside_root' | 'path_traversal' | 'deny_list';

export interface CheckResult {
  allowed: boolean;
  normalizedPath: string;
  reason?: DenyReason;
}

export interface FilePathBoundaryCheckerOptions {
  rootDir: string;
  allowList?: string[];
  denyList?: string[];
}

export class FilePathBoundaryChecker {
  private readonly rootDir: string;
  private readonly allowList: string[];
  private readonly denyList: string[];

  constructor(options: FilePathBoundaryCheckerOptions) {
    this.rootDir = options.rootDir.replace(/\/$/, ''); // strip trailing slash
    this.allowList = (options.allowList ?? []).map(p => p.replace(/\/$/, ''));
    this.denyList = (options.denyList ?? []).map(p => p.replace(/\/$/, ''));
  }

  /**
   * 检查单个路径是否在边界内
   */
  check(filePath: string): CheckResult {
    const normalized = path.resolve(filePath);

    // Check if the path traverses outside root (before resolving)
    // We detect this by comparing the original (unresolved) with resolved
    const isTraversal =
      filePath.includes('..') && !normalized.startsWith(this.rootDir);

    if (isTraversal) {
      return { allowed: false, normalizedPath: normalized, reason: 'path_traversal' };
    }

    // Check denyList first (deny takes priority)
    for (const denied of this.denyList) {
      if (normalized === denied || normalized.startsWith(denied + path.sep)) {
        return { allowed: false, normalizedPath: normalized, reason: 'deny_list' };
      }
    }

    // Check allowList (explicit whitelist)
    for (const allowed of this.allowList) {
      if (normalized === allowed || normalized.startsWith(allowed + path.sep)) {
        return { allowed: true, normalizedPath: normalized };
      }
    }

    // Check root boundary
    const insideRoot =
      normalized === this.rootDir ||
      normalized.startsWith(this.rootDir + path.sep);

    if (!insideRoot) {
      const reason: DenyReason =
        filePath.includes('..') ? 'path_traversal' : 'outside_root';
      return { allowed: false, normalizedPath: normalized, reason };
    }

    return { allowed: true, normalizedPath: normalized };
  }

  /**
   * 批量检查路径
   */
  checkAll(paths: string[]): CheckResult[] {
    return paths.map(p => this.check(p));
  }
}
