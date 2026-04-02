/**
 * 第3层：业务逻辑层 - 工具推荐引擎
 *
 * 根据用户输入的自然语言意图推荐合适的工具。
 * 基于关键词/正则模式匹配，带置信度评分和排序。
 */

/** 推荐规则 */
export interface RecommendRule {
  patterns: RegExp[];
  tool: string;
  reason: string;
  score: number;  // 0~1，越高越相关
}

/** 推荐结果 */
export interface ToolRecommendation {
  name: string;
  reason: string;
  score: number;
}

/** 内置推荐规则 */
const BUILTIN_RULES: RecommendRule[] = [
  {
    patterns: [/读取/, /read/, /查看/, /看看/, /打开/, /open/, /cat\s/, /显示/],
    tool: 'Read',
    reason: '读取文件内容',
    score: 0.9,
  },
  {
    patterns: [/修改/, /edit/, /改/, /替换/, /replace/, /更新/, /update/, /rename/, /重命名/],
    tool: 'Edit',
    reason: '编辑修改文件',
    score: 0.9,
  },
  {
    patterns: [/创建/, /create/, /新建/, /写入/, /write/, /生成/, /generate/],
    tool: 'Write',
    reason: '创建或写入文件',
    score: 0.9,
  },
  {
    patterns: [/搜索/, /search/, /grep/, /查找.*包含/, /找.*出现/, /find.*usage/, /包含/],
    tool: 'Grep',
    reason: '搜索文件内容',
    score: 0.9,
  },
  {
    patterns: [/查找.*文件/, /find.*file/, /找.*\./, /glob/, /列出.*文件/, /所有.*文件/],
    tool: 'Glob',
    reason: '查找文件',
    score: 0.85,
  },
  {
    patterns: [/运行/, /run/, /执行/, /exec/, /命令/, /command/, /安装/, /install/, /npm/, /git\s/, /yarn/, /pip/, /make/],
    tool: 'Bash',
    reason: '执行命令',
    score: 0.85,
  },
  {
    patterns: [/https?:\/\//, /网页/, /url/, /web/, /抓取/, /fetch/],
    tool: 'WebFetch',
    reason: '抓取网页内容',
    score: 0.9,
  },
  {
    patterns: [/notebook/, /ipynb/, /jupyter/],
    tool: 'NotebookEdit',
    reason: '编辑 Jupyter Notebook',
    score: 0.9,
  },
];

export class ToolRecommender {
  private rules: RecommendRule[] = [...BUILTIN_RULES];

  /** 添加自定义推荐规则 */
  addRule(rule: RecommendRule): void {
    this.rules.push(rule);
  }

  /** 根据用户输入推荐工具（按相关性排序） */
  recommend(input: string): ToolRecommendation[] {
    const lower = input.toLowerCase();
    const matches = new Map<string, ToolRecommendation>();

    for (const rule of this.rules) {
      for (const pattern of rule.patterns) {
        if (pattern.test(lower) || pattern.test(input)) {
          const existing = matches.get(rule.tool);
          if (!existing || existing.score < rule.score) {
            matches.set(rule.tool, {
              name: rule.tool,
              reason: rule.reason,
              score: rule.score,
            });
          }
          break; // 一个规则中的多个 pattern 只需匹配一个
        }
      }
    }

    return [...matches.values()].sort((a, b) => b.score - a.score);
  }
}
