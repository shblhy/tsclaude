/**
 * 第1层：基础设施层 - 树形展示器
 *
 * 对应 Claude Code 的 src/utils/treeify.ts
 *
 * 核心职责：
 * - 将嵌套对象渲染为 ASCII 树形结构
 * - 支持显示/隐藏值
 * - 支持过滤函数属性
 * - 检测循环引用
 */

export type TreeNode = {
  [key: string]: TreeNode | string | undefined;
};

export type TreeifyOptions = {
  showValues?: boolean;
  hideFunctions?: boolean;
};

const TREE_CHARS = {
  branch: '├',
  lastBranch: '└',
  line: '│',
  empty: ' ',
};

/**
 * 将嵌套对象渲染为 ASCII 树形结构
 *
 * @example
 * treeify({ src: { main: 'ts', utils: { helper: 'ts' } } })
 * // ├ src
 * // │ ├ main: ts
 * // │ └ utils
 * //     └ helper: ts
 */
export function treeify(obj: TreeNode, options: TreeifyOptions = {}): string {
  const { showValues = true, hideFunctions = false } = options;

  const lines: string[] = [];
  const visited = new WeakSet<object>();

  function growBranch(
    node: TreeNode | string,
    prefix: string,
    _isLast: boolean,
    depth: number = 0,
  ): void {
    if (typeof node === 'string') {
      lines.push(prefix + node);
      return;
    }

    if (typeof node !== 'object' || node === null) {
      if (showValues) {
        lines.push(prefix + String(node));
      }
      return;
    }

    if (visited.has(node)) {
      lines.push(prefix + '[Circular]');
      return;
    }
    visited.add(node);

    const keys = Object.keys(node).filter(key => {
      const value = node[key];
      if (hideFunctions && typeof value === 'function') return false;
      return true;
    });

    keys.forEach((key, index) => {
      const value = node[key];
      const isLastKey = index === keys.length - 1;
      const nodePrefix = depth === 0 && index === 0 ? '' : prefix;

      const treeChar = isLastKey
        ? TREE_CHARS.lastBranch
        : TREE_CHARS.branch;

      let line = nodePrefix + treeChar + (key.trim() ? ' ' + key : '');
      const shouldAddColon = key.trim() !== '';

      if (value && typeof value === 'object' && visited.has(value)) {
        lines.push(
          line + (shouldAddColon ? ': ' : line ? ' ' : '') + '[Circular]',
        );
      } else if (value && typeof value === 'object' && !Array.isArray(value)) {
        lines.push(line);
        const continuationChar = isLastKey
          ? TREE_CHARS.empty
          : TREE_CHARS.line;
        const nextPrefix = nodePrefix + continuationChar + ' ';
        growBranch(value, nextPrefix, isLastKey, depth + 1);
      } else if (Array.isArray(value)) {
        lines.push(
          line +
            (shouldAddColon ? ': ' : line ? ' ' : '') +
            '[Array(' + value.length + ')]',
        );
      } else if (showValues) {
        const valueStr =
          typeof value === 'function' ? '[Function]' : String(value);
        line += (shouldAddColon ? ': ' : line ? ' ' : '') + valueStr;
        lines.push(line);
      } else {
        lines.push(line);
      }
    });
  }

  const keys = Object.keys(obj);
  if (keys.length === 0) {
    return '(empty)';
  }

  growBranch(obj, '', true);
  return lines.join('\n');
}
