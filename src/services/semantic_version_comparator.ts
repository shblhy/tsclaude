/**
 * SemanticVersionComparator - 语义化版本比较器
 *
 * 解析和比较符合 semver 规范（major.minor.patch[-pre][+build]）的版本字符串。
 * 支持：
 * - 解析版本字符串
 * - compare / gt / lt / eq / gte / lte 比较
 * - satisfies 范围检查（>=、>、<=、<、= 前缀）
 * - sort 升序排列
 */

export interface ParsedVersion {
  major: number;
  minor: number;
  patch: number;
  preRelease?: string;
  build?: string;
  raw: string;
}

const VERSION_RE = /^(\d+)\.(\d+)\.(\d+)(?:-([^+]+))?(?:\+(.+))?$/;

/**
 * 解析 semver 字符串
 * @throws 当字符串不符合 semver 格式时抛出错误
 */
export function parseVersion(version: string): ParsedVersion {
  const m = VERSION_RE.exec(version.trim());
  if (!m) {
    throw new Error(`Invalid semver string: "${version}"`);
  }
  return {
    major: parseInt(m[1], 10),
    minor: parseInt(m[2], 10),
    patch: parseInt(m[3], 10),
    preRelease: m[4],
    build: m[5],
    raw: version,
  };
}

export class SemanticVersionComparator {
  /**
   * 比较两个版本
   * @returns 负数 (a < b)、0 (a === b)、正数 (a > b)
   */
  compare(a: string, b: string): number {
    const va = parseVersion(a);
    const vb = parseVersion(b);

    // 主版本
    if (va.major !== vb.major) return va.major - vb.major;
    if (va.minor !== vb.minor) return va.minor - vb.minor;
    if (va.patch !== vb.patch) return va.patch - vb.patch;

    // pre-release：有 pre-release 的比无 pre-release 的低
    if (va.preRelease && !vb.preRelease) return -1;
    if (!va.preRelease && vb.preRelease) return 1;
    if (va.preRelease && vb.preRelease) {
      return va.preRelease < vb.preRelease ? -1 : va.preRelease > vb.preRelease ? 1 : 0;
    }

    return 0;
  }

  gt(a: string, b: string): boolean { return this.compare(a, b) > 0; }
  lt(a: string, b: string): boolean { return this.compare(a, b) < 0; }
  eq(a: string, b: string): boolean { return this.compare(a, b) === 0; }
  gte(a: string, b: string): boolean { return this.compare(a, b) >= 0; }
  lte(a: string, b: string): boolean { return this.compare(a, b) <= 0; }

  /**
   * 检查版本是否满足范围约束
   * 支持前缀：>=、>、<=、<、=（或无前缀，等同于 =）
   */
  satisfies(version: string, range: string): boolean {
    const ops = ['>=', '<=', '>', '<', '='];
    let op = '=';
    let rangeVersion = range.trim();

    for (const candidate of ops) {
      if (rangeVersion.startsWith(candidate)) {
        op = candidate;
        rangeVersion = rangeVersion.slice(candidate.length).trim();
        break;
      }
    }

    switch (op) {
      case '>=': return this.gte(version, rangeVersion);
      case '<=': return this.lte(version, rangeVersion);
      case '>':  return this.gt(version, rangeVersion);
      case '<':  return this.lt(version, rangeVersion);
      case '=':
      default:   return this.eq(version, rangeVersion);
    }
  }

  /**
   * 将版本字符串数组按升序排列（返回新数组）
   */
  sort(versions: string[]): string[] {
    return [...versions].sort((a, b) => this.compare(a, b));
  }
}
