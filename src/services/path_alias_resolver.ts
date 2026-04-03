/**
 * PathAliasResolver - 路径别名解析器
 *
 * 对应 Claude Code / TypeScript 项目中 tsconfig.paths / webpack alias 功能。
 * 将以别名开头的导入路径替换为实际路径（仅处理路径字符串，不涉及文件 I/O）。
 *
 * 规则：
 * - 别名只匹配路径的开头
 * - 优先使用最长匹配的别名（避免短前缀抢先匹配）
 * - 别名和目标路径的尾部斜杠会被规范化处理
 */
export class PathAliasResolver {
  private readonly aliases: Map<string, string>;

  constructor(aliases: Record<string, string>) {
    this.aliases = new Map(
      Object.entries(aliases).map(([k, v]) => [this.normalize(k), this.normalize(v)])
    );
  }

  /**
   * 解析路径中的别名前缀。
   * 返回展开后的路径；若无匹配别名则返回原路径。
   */
  resolve(inputPath: string): string {
    // 按别名长度降序排列，优先最长匹配
    const sorted = Array.from(this.aliases.entries()).sort(
      ([a], [b]) => b.length - a.length
    );

    for (const [alias, target] of sorted) {
      if (inputPath === alias) {
        return target;
      }
      if (inputPath.startsWith(alias + '/')) {
        return target + '/' + inputPath.slice(alias.length + 1);
      }
    }

    return inputPath;
  }

  /** 添加或覆盖别名 */
  addAlias(alias: string, target: string): void {
    this.aliases.set(this.normalize(alias), this.normalize(target));
  }

  /** 移除别名 */
  removeAlias(alias: string): void {
    this.aliases.delete(this.normalize(alias));
  }

  /** 返回当前所有别名映射（副本） */
  listAliases(): Record<string, string> {
    return Object.fromEntries(this.aliases.entries());
  }

  /** 去除尾部斜杠 */
  private normalize(path: string): string {
    return path.replace(/\/+$/, '');
  }
}
