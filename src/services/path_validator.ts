/**
 * 第3层：业务逻辑层 - 路径安全验证器
 *
 * 确保文件操作限制在允许的目录内：
 * - 工作目录限制
 * - 路径遍历（../）防御
 * - 敏感文件模式拒绝（.env, .git/, .ssh/）
 * - 自定义允许/拒绝规则
 */
import { resolve } from 'node:path';

/** 内置敏感路径模式 */
const BUILTIN_DENY_PATTERNS: RegExp[] = [
  /\/\.git\//, // .git 目录
  /\/\.env(\.\w+)?$/, // .env 文件
  /\/\.ssh\//, // SSH 目录
  /\/\.gnupg\//, // GPG 目录
  /\/\.aws\//, // AWS 凭证
  /\/\.docker\/config\.json$/, // Docker 凭证
];

/** 验证选项 */
export interface PathValidatorOptions {
  /** 额外允许的目录 */
  additionalDirs?: string[];
  /** 额外的拒绝模式 */
  denyPatterns?: RegExp[];
  /** 是否禁用内置敏感文件检查（默认 false） */
  disableBuiltinDeny?: boolean;
}

/** 验证结果 */
export interface ValidationResult {
  allowed: boolean;
  reason: string;
}

export class PathValidator {
  private allowedDirs: string[];
  private denyPatterns: RegExp[];

  constructor(workDir: string, options: PathValidatorOptions = {}) {
    this.allowedDirs = [resolve(workDir)];
    if (options.additionalDirs) {
      for (const dir of options.additionalDirs) {
        this.allowedDirs.push(resolve(dir));
      }
    }

    this.denyPatterns = [];
    if (!options.disableBuiltinDeny) {
      this.denyPatterns.push(...BUILTIN_DENY_PATTERNS);
    }
    if (options.denyPatterns) {
      this.denyPatterns.push(...options.denyPatterns);
    }
  }

  /** 检查路径是否允许访问（读或写） */
  isAllowed(path: string): boolean {
    return this.validate(path).allowed;
  }

  /** 检查路径是否允许写入 */
  isAllowedWrite(path: string): boolean {
    return this.validate(path).allowed;
  }

  /** 详细验证 */
  validate(path: string): ValidationResult {
    // 空路径
    if (!path || !path.trim()) {
      return { allowed: false, reason: '路径为空' };
    }

    // 必须是绝对路径
    if (!path.startsWith('/')) {
      return { allowed: false, reason: '必须使用绝对路径' };
    }

    // 解析路径（消除 ../ 等）
    const resolved = resolve(path);

    // 检查是否在允许的目录内
    const inAllowedDir = this.allowedDirs.some(dir =>
      resolved === dir || resolved.startsWith(dir + '/'),
    );

    if (!inAllowedDir) {
      return { allowed: false, reason: `路径不在允许的目录内（允许: ${this.allowedDirs.join(', ')}）` };
    }

    // 检查拒绝模式
    for (const pattern of this.denyPatterns) {
      if (pattern.test(resolved)) {
        return { allowed: false, reason: `路径匹配敏感文件模式: ${pattern}` };
      }
    }

    return { allowed: true, reason: '' };
  }
}
