/**
 * FilePathNormalizer - 文件路径规范化器
 *
 * 对应 Claude Code 的 path_validator.ts + sanitize_path.ts：
 * - 规范化相对/绝对路径
 * - 验证路径是否在工作区边界内（防止目录遍历）
 */
import path from 'node:path';
import os from 'node:os';

export interface FilePathNormalizerOptions {
  /** 工作区根目录（绝对路径） */
  workspaceRoot: string;
}

export class FilePathNormalizer {
  private readonly workspaceRoot: string;

  constructor(opts: FilePathNormalizerOptions) {
    this.workspaceRoot = path.normalize(opts.workspaceRoot);
  }

  /**
   * 规范化路径：
   * - 展开 ~ 为 home 目录
   * - 相对路径以工作区为基准解析为绝对路径
   * - 消除 ./ ../ 和多余斜杠
   */
  normalize(inputPath: string): string {
    let p = inputPath;

    // 展开 ~
    if (p.startsWith('~')) {
      p = path.join(os.homedir(), p.slice(1));
    }

    // 相对路径基于 workspaceRoot 解析
    if (!path.isAbsolute(p)) {
      p = path.join(this.workspaceRoot, p);
    }

    return path.normalize(p);
  }

  /** 检查路径是否在工作区边界内 */
  isWithinWorkspace(inputPath: string): boolean {
    const normalized = path.normalize(inputPath);
    const rel = path.relative(this.workspaceRoot, normalized);
    // 如果 relative 路径以 .. 开头，说明路径在工作区外
    return !rel.startsWith('..') && !path.isAbsolute(rel);
  }

  /**
   * 安全规范化：
   * - 如果规范化后的路径在工作区内，返回规范化路径
   * - 否则返回 null
   */
  safeNormalize(inputPath: string): string | null {
    const normalized = this.normalize(inputPath);
    if (this.isWithinWorkspace(normalized)) return normalized;
    return null;
  }

  /** 返回相对于工作区根目录的相对路径 */
  relative(absolutePath: string): string {
    return path.relative(this.workspaceRoot, absolutePath);
  }

  /** 检测是否以 ~ 开头 */
  static isTildePath(p: string): boolean {
    return p.startsWith('~');
  }

  /** 检测路径中是否包含目录遍历序列 */
  static hasTraversalAttempt(p: string): boolean {
    // 检查包含 .. 路径段
    const normalized = path.normalize(p);
    return normalized.includes('..');
  }
}
