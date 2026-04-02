/**
 * 第2层：UI 层 - 代码块语法高亮
 *
 * 对应 Claude Code 的终端渲染中对 markdown 代码块的着色处理。
 * 纯 ANSI 转义实现，无外部依赖。
 *
 * 支持语言：TypeScript/JavaScript, Python, Bash/Shell, JSON, Go
 * 高亮元素：关键词、字符串、注释、数字、变量（Bash $VAR）
 */

// ── ANSI 颜色 ───────────────────────────────────────────────────
const RESET   = '\x1b[0m';
const KEYWORD = '\x1b[0;34m';
const STRING  = '\x1b[0;33m';
const COMMENT = '\x1b[2m';
const NUMBER  = '\x1b[0;35m';
const VARIABLE = '\x1b[0;36m';
const JSONKEY = '\x1b[0;36m';

// ── 语言关键词集 ─────────────────────────────────────────────────
const KEYWORDS: Record<string, Set<string>> = {
  typescript: new Set([
    'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while',
    'class', 'extends', 'import', 'export', 'from', 'default', 'new', 'this',
    'async', 'await', 'try', 'catch', 'throw', 'typeof', 'instanceof', 'of',
    'interface', 'type', 'enum', 'implements', 'public', 'private', 'static',
    'readonly', 'abstract', 'switch', 'case', 'break', 'continue',
    'true', 'false', 'null', 'undefined', 'void', 'super', 'yield',
    'do', 'delete', 'in', 'finally', 'as', 'satisfies',
  ]),
  python: new Set([
    'def', 'class', 'return', 'if', 'elif', 'else', 'for', 'while', 'import',
    'from', 'as', 'with', 'try', 'except', 'finally', 'raise', 'pass',
    'lambda', 'yield', 'self', 'cls', 'and', 'or', 'not', 'is', 'in',
    'True', 'False', 'None', 'break', 'continue', 'del', 'global', 'nonlocal',
    'assert', 'async', 'await',
  ]),
  bash: new Set([
    'if', 'then', 'else', 'elif', 'fi', 'for', 'while', 'do', 'done',
    'case', 'esac', 'in', 'function', 'return', 'local', 'export',
    'echo', 'exit', 'cd', 'ls', 'cat', 'grep', 'sed', 'awk', 'find',
    'mkdir', 'rm', 'cp', 'mv', 'chmod', 'chown', 'curl', 'wget',
    'git', 'npm', 'npx', 'yarn', 'pip', 'python', 'node', 'docker',
    'sudo', 'source', 'set', 'unset', 'read', 'shift', 'true', 'false',
  ]),
  go: new Set([
    'func', 'return', 'if', 'else', 'for', 'range', 'switch', 'case',
    'default', 'break', 'continue', 'go', 'defer', 'select', 'chan',
    'package', 'import', 'var', 'const', 'type', 'struct', 'interface',
    'map', 'make', 'new', 'append', 'len', 'cap', 'nil', 'true', 'false',
    'error', 'string', 'int', 'bool', 'byte', 'float64', 'float32',
  ]),
  json: new Set(['true', 'false', 'null']),
};

KEYWORDS.javascript = KEYWORDS.typescript;

// ── 语言别名 ────────────────────────────────────────────────────
const LANG_ALIASES: Record<string, string> = {
  ts: 'typescript', tsx: 'typescript', jsx: 'javascript', js: 'javascript',
  py: 'python', sh: 'bash', shell: 'bash', zsh: 'bash',
  golang: 'go',
};

function resolveLang(lang: string): string {
  const lower = lang.toLowerCase().trim();
  return LANG_ALIASES[lower] || lower;
}

function getKeywords(lang: string): Set<string> {
  return KEYWORDS[lang] || KEYWORDS.typescript;
}

// ── 单行高亮 ────────────────────────────────────────────────────

/** 对单行代码应用语法高亮，返回含 ANSI 转义的字符串 */
export function highlightLine(line: string, lang: string): string {
  if (!line) return '';
  const resolved = resolveLang(lang);

  if (resolved === 'json') return highlightJsonLine(line);

  const keywords = getKeywords(resolved);
  const hashComment = resolved === 'python' || resolved === 'bash';

  // 整行注释
  const trimmed = line.trimStart();
  if (hashComment && trimmed.startsWith('#')) {
    return `${COMMENT}${line}${RESET}`;
  }
  if (!hashComment && trimmed.startsWith('//')) {
    return `${COMMENT}${line}${RESET}`;
  }

  let result = '';
  let i = 0;
  while (i < line.length) {
    // 字符串
    if (line[i] === "'" || line[i] === '"' || line[i] === '`') {
      const q = line[i];
      let j = i + 1;
      while (j < line.length && line[j] !== q) { if (line[j] === '\\') j++; j++; }
      j++;
      result += `${STRING}${line.slice(i, j)}${RESET}`;
      i = j;
      continue;
    }

    // 行内注释 //
    if (line[i] === '/' && line[i + 1] === '/' && !hashComment) {
      result += `${COMMENT}${line.slice(i)}${RESET}`;
      break;
    }

    // 行内注释 #
    if (line[i] === '#' && hashComment) {
      result += `${COMMENT}${line.slice(i)}${RESET}`;
      break;
    }

    // Bash 变量 $VAR or ${VAR}
    if (line[i] === '$' && resolved === 'bash') {
      let j = i + 1;
      if (j < line.length && line[j] === '{') {
        const end = line.indexOf('}', j);
        j = end >= 0 ? end + 1 : line.length;
      } else {
        while (j < line.length && /[a-zA-Z0-9_]/.test(line[j])) j++;
      }
      result += `${VARIABLE}${line.slice(i, j)}${RESET}`;
      i = j;
      continue;
    }

    // 数字
    if (/[0-9]/.test(line[i]) && (i === 0 || !/[a-zA-Z_]/.test(line[i - 1]))) {
      let j = i;
      while (j < line.length && /[0-9.xXa-fA-F_]/.test(line[j])) j++;
      result += `${NUMBER}${line.slice(i, j)}${RESET}`;
      i = j;
      continue;
    }

    // 标识符/关键词
    if (/[a-zA-Z_]/.test(line[i])) {
      let j = i;
      while (j < line.length && /[a-zA-Z0-9_]/.test(line[j])) j++;
      const word = line.slice(i, j);
      result += keywords.has(word) ? `${KEYWORD}${word}${RESET}` : word;
      i = j;
      continue;
    }

    result += line[i];
    i++;
  }
  return result;
}

/** JSON 专用高亮 */
function highlightJsonLine(line: string): string {
  let result = '';
  let i = 0;
  while (i < line.length) {
    // 字符串
    if (line[i] === '"') {
      let j = i + 1;
      while (j < line.length && line[j] !== '"') { if (line[j] === '\\') j++; j++; }
      j++;
      const str = line.slice(i, j);
      let k = j;
      while (k < line.length && line[k] === ' ') k++;
      result += (line[k] === ':') ? `${JSONKEY}${str}${RESET}` : `${STRING}${str}${RESET}`;
      i = j;
      continue;
    }
    // 数字
    if (/[0-9-]/.test(line[i]) && (i === 0 || !/[a-zA-Z_]/.test(line[i - 1]))) {
      let j = i;
      if (line[j] === '-') j++;
      while (j < line.length && /[0-9.eE]/.test(line[j])) j++;
      if (j > i + (line[i] === '-' ? 1 : 0)) {
        result += `${NUMBER}${line.slice(i, j)}${RESET}`;
        i = j;
        continue;
      }
    }
    // true/false/null
    let matched = false;
    for (const kw of ['true', 'false', 'null']) {
      if (line.slice(i).startsWith(kw) && (i + kw.length >= line.length || !/[a-zA-Z]/.test(line[i + kw.length]))) {
        result += `${KEYWORD}${kw}${RESET}`;
        i += kw.length;
        matched = true;
        break;
      }
    }
    if (matched) continue;
    // 其他字符
    result += line[i];
    i++;
  }
  return result;
}

// ── 多行代码块高亮 ──────────────────────────────────────────────

/** 对整个代码块（多行）应用高亮 */
export function highlightCodeBlock(code: string, lang: string): string {
  if (!code) return '';
  return code.split('\n').map(line => highlightLine(line, lang)).join('\n');
}

// ── 流式渲染器 ──────────────────────────────────────────────────

/**
 * 流式高亮器：逐 chunk 处理 markdown，检测代码块并高亮。
 */
export class StreamingHighlighter {
  private inCodeBlock = false;
  private _currentLang = '';
  private buffer = '';

  get currentLanguage(): string { return this._currentLang; }

  /** 处理一个流式 chunk，返回着色后的文本 */
  process(chunk: string): string {
    this.buffer += chunk;
    let output = '';

    while (this.buffer.length > 0) {
      const nlIdx = this.buffer.indexOf('\n');
      if (nlIdx < 0) {
        // 没有完整行
        if (!this.inCodeBlock && !this.buffer.startsWith('`')) {
          output += this.buffer;
          this.buffer = '';
        }
        break;
      }

      const line = this.buffer.slice(0, nlIdx);
      this.buffer = this.buffer.slice(nlIdx + 1);

      if (!this.inCodeBlock) {
        if (line.startsWith('```')) {
          this.inCodeBlock = true;
          this._currentLang = resolveLang(line.slice(3).trim());
          output += line + '\n';
        } else {
          output += line + '\n';
        }
      } else {
        if (line === '```') {
          this.inCodeBlock = false;
          this._currentLang = '';
          output += line + '\n';
        } else {
          output += highlightLine(line, this._currentLang) + '\n';
        }
      }
    }

    return output;
  }
}
