/**
 * StartupFastPathRouter
 *
 * 对应 Claude Code 的启动路径快速分流策略：
 * 根据命令行参数将启动路径分流到最小加载路径，
 * 避免完整启动的 1.5-3 秒开销。
 *
 * 路径优先级（从高到低）：
 *   version    - --version/-v（仅输出版本号，无需加载任何模块）
 *   dump       - --dump-system-prompt（仅加载配置和系统提示词）
 *   mcp-server - --claude-in-chrome-mcp/--mcp-server（独立 MCP 服务器进程）
 *   full       - 所有其他情况（完整启动：动态 import + 并行预读取）
 */

export type StartupPath = 'version' | 'dump' | 'mcp-server' | 'full';

export interface PathMetadata {
  /** 路径描述 */
  description: string;
  /** 是否需要完整模块加载 */
  requiresFullLoad: boolean;
  /** 预期启动时间（毫秒） */
  estimatedMs: number;
}

/** 路径检测规则（优先级从高到低） */
const PATH_RULES: Array<{
  path: StartupPath;
  flags: string[];
}> = [
  {
    path: 'version',
    flags: ['--version', '-v'],
  },
  {
    path: 'dump',
    flags: ['--dump-system-prompt', '--print-system-prompt'],
  },
  {
    path: 'mcp-server',
    flags: ['--claude-in-chrome-mcp', '--mcp-server'],
  },
];

const PATH_METADATA: Record<StartupPath, PathMetadata> = {
  version: {
    description: 'Output version string without loading any modules',
    requiresFullLoad: false,
    estimatedMs: 5,
  },
  dump: {
    description: 'Minimal load path: config + system prompt only',
    requiresFullLoad: false,
    estimatedMs: 200,
  },
  'mcp-server': {
    description: 'Independent MCP server process for browser integration',
    requiresFullLoad: false,
    estimatedMs: 300,
  },
  full: {
    description: 'Full startup: dynamic import + parallel prefetch',
    requiresFullLoad: true,
    estimatedMs: 2000,
  },
};

export class StartupFastPathRouter {
  /**
   * 根据命令行参数列表解析启动路径。
   * 按优先级顺序检测，找不到特殊路径则回退到 full。
   */
  resolve(args: string[]): StartupPath {
    const argSet = new Set(args);

    for (const { path, flags } of PATH_RULES) {
      if (flags.some(f => argSet.has(f))) {
        return path;
      }
    }

    return 'full';
  }

  /**
   * 返回指定启动路径的元数据描述。
   */
  metadata(path: StartupPath): PathMetadata {
    return PATH_METADATA[path];
  }

  /**
   * 返回所有已知的启动路径列表。
   */
  knownPaths(): StartupPath[] {
    return Object.keys(PATH_METADATA) as StartupPath[];
  }
}
