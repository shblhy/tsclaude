/**
 * 测试：MarkdownRenderer - 终端 Markdown 渲染器
 *
 * Cycle 52：标题、列表、代码块、粗体/斜体、链接、分隔线
 */

import { MarkdownRenderer } from '../src/ui/markdown_renderer.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

const strip = (s: string) => s.replace(/\x1b\[[0-9;]*m/g, '');

// ── 标题 ──

console.log('标题');

{
  const result = MarkdownRenderer.render('# Hello');
  assert(result.includes('Hello'), '包含标题文本');
  assert(result.includes('\x1b['), '标题有 ANSI 着色');
}

{
  const result = MarkdownRenderer.render('## Second');
  assert(result.includes('Second'), '二级标题');
}

{
  const result = MarkdownRenderer.render('### Third');
  assert(result.includes('Third'), '三级标题');
}

// ── 粗体 ──

console.log('粗体');

{
  const result = MarkdownRenderer.render('this is **bold** text');
  assert(result.includes('bold'), '包含粗体文本');
  assert(result.includes('\x1b[1m') || result.includes('\x1b['), '粗体有 ANSI');
}

{
  const result = MarkdownRenderer.render('__also bold__');
  assert(result.includes('also bold'), '__粗体__');
}

// ── 斜体 ──

console.log('斜体');

{
  const result = MarkdownRenderer.render('this is *italic* text');
  assert(result.includes('italic'), '包含斜体文本');
}

// ── 行内代码 ──

console.log('行内代码');

{
  const result = MarkdownRenderer.render('use `npm install` here');
  assert(result.includes('npm install'), '包含行内代码');
  assert(result.includes('\x1b['), '行内代码有着色');
}

// ── 代码块 ──

console.log('代码块');

{
  const md = '```js\nconst x = 1;\n```';
  const result = MarkdownRenderer.render(md);
  assert(result.includes('const'), '包含代码内容');
}

{
  const md = '```\nplain code\n```';
  const result = MarkdownRenderer.render(md);
  assert(result.includes('plain code'), '无语言代码块');
}

// ── 无序列表 ──

console.log('无序列表');

{
  const md = '- item 1\n- item 2\n- item 3';
  const result = MarkdownRenderer.render(md);
  const stripped = strip(result);
  assert(stripped.includes('item 1'), '包含 item 1');
  assert(stripped.includes('item 2'), '包含 item 2');
  assert(stripped.includes('•') || stripped.includes('·') || stripped.includes('-'), '有列表标记');
}

{
  const md = '* star item\n* another';
  const result = MarkdownRenderer.render(md);
  assert(strip(result).includes('star item'), '* 列表');
}

// ── 有序列表 ──

console.log('有序列表');

{
  const md = '1. first\n2. second\n3. third';
  const result = MarkdownRenderer.render(md);
  const stripped = strip(result);
  assert(stripped.includes('first'), '有序列表项 1');
  assert(stripped.includes('second'), '有序列表项 2');
}

// ── 链接 ──

console.log('链接');

{
  const md = 'visit [Google](https://google.com) now';
  const result = MarkdownRenderer.render(md);
  const stripped = strip(result);
  assert(stripped.includes('Google'), '链接文本');
  assert(stripped.includes('google.com') || result.includes('google.com'), '链接地址');
}

// ── 分隔线 ──

console.log('分隔线');

{
  const md = 'before\n---\nafter';
  const result = MarkdownRenderer.render(md);
  assert(result.includes('─') || result.includes('—') || result.includes('---'), '有分隔线');
}

// ── 混合内容 ──

console.log('混合内容');

{
  const md = [
    '# Title',
    '',
    'Some **bold** and *italic* text.',
    '',
    '- item 1',
    '- item 2',
    '',
    '```ts',
    'const x = 1;',
    '```',
  ].join('\n');

  const result = MarkdownRenderer.render(md);
  const stripped = strip(result);
  assert(stripped.includes('Title'), '混合内容标题');
  assert(stripped.includes('bold'), '混合内容粗体');
  assert(stripped.includes('item 1'), '混合内容列表');
}

// ── 空输入 ──

console.log('空输入');

{
  assertEq(MarkdownRenderer.render(''), '', '空字符串');
  assertEq(MarkdownRenderer.render('\n\n'), '\n\n', '空行保留');
}

// ── 纯文本不变 ──

console.log('纯文本');

{
  const plain = 'just normal text without any markdown';
  const result = MarkdownRenderer.render(plain);
  assertEq(strip(result), plain, '纯文本不变');
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
