/**
 * 测试：DisplayTags 清理与 BOM 剥离
 *
 * 对应 Claude Code 的 displayTags.ts + jsonRead.ts
 * XML 标签清理 + UTF-8 BOM 剥离
 *
 * 运行方式：npx tsx tests/test_display_tags.ts
 */
import {
  stripDisplayTags,
  stripDisplayTagsAllowEmpty,
  stripIdeContextTags,
  stripBOM,
} from '../src/infra/display_tags.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// stripBOM
// ============================================================
{
  test('stripBOM 有 BOM', stripBOM('\uFEFFhello') === 'hello');
  test('stripBOM 无 BOM', stripBOM('hello') === 'hello');
  test('stripBOM 空字符串', stripBOM('') === '');
  test('stripBOM 只有 BOM', stripBOM('\uFEFF') === '');
  test('stripBOM BOM 在中间不剥离', stripBOM('he\uFEFFllo') === 'he\uFEFFllo');
}

// ============================================================
// stripDisplayTags 基本
// ============================================================
{
  test('stripDisplayTags 无标签', stripDisplayTags('hello world') === 'hello world');
  test('stripDisplayTags 简单标签', stripDisplayTags('<context>data</context> hello') === 'hello');
  test('stripDisplayTags 多个标签',
    stripDisplayTags('<context>x</context> hello <metadata>y</metadata>') === 'hello');
}

// ============================================================
// stripDisplayTags 保留大写标签
// ============================================================
{
  test('stripDisplayTags 保留大写', stripDisplayTags('<Button>text</Button>') === '<Button>text</Button>');
  test('stripDisplayTags 保留 JSX', stripDisplayTags('fix the <Component>layout</Component>') === 'fix the <Component>layout</Component>');
}

// ============================================================
// stripDisplayTags 全部是标签（返回原始）
// ============================================================
{
  const original = '<context>data</context>';
  test('stripDisplayTags 全标签返回原始', stripDisplayTags(original) === original);
}

// ============================================================
// stripDisplayTags 多行内容
// ============================================================
{
  const input = '<context>\nline1\nline2\n</context>\nhello';
  test('stripDisplayTags 多行', stripDisplayTags(input) === 'hello');
}

// ============================================================
// stripDisplayTags 带属性
// ============================================================
{
  test('stripDisplayTags 带属性',
    stripDisplayTags('<context type="ide">data</context> hello') === 'hello');
}

// ============================================================
// stripDisplayTags 嵌套标签
// ============================================================
{
  test('stripDisplayTags 连字符标签',
    stripDisplayTags('<ide-context>data</ide-context> hello') === 'hello');
}

// ============================================================
// stripDisplayTagsAllowEmpty
// ============================================================
{
  test('allowEmpty 有内容', stripDisplayTagsAllowEmpty('<context>x</context> hello') === 'hello');
  test('allowEmpty 全标签返回空', stripDisplayTagsAllowEmpty('<context>data</context>') === '');
  test('allowEmpty 无标签', stripDisplayTagsAllowEmpty('hello') === 'hello');
}

// ============================================================
// stripIdeContextTags
// ============================================================
{
  test('stripIde 清理 ide_opened_file',
    stripIdeContextTags('<ide_opened_file path="x">data</ide_opened_file> hello') === 'hello');
  test('stripIde 清理 ide_selection',
    stripIdeContextTags('<ide_selection>data</ide_selection> hello') === 'hello');
  test('stripIde 保留其他标签',
    stripIdeContextTags('<context>data</context> hello') === '<context>data</context> hello');
  test('stripIde 保留普通文本',
    stripIdeContextTags('hello world') === 'hello world');
}

// ============================================================
// stripDisplayTags 不匹配非闭合标签
// ============================================================
{
  test('stripDisplayTags 不匹配 x < y', stripDisplayTags('when x < y') === 'when x < y');
  test('stripDisplayTags 不匹配 doctype', stripDisplayTags('<!DOCTYPE html>') === '<!DOCTYPE html>');
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nDisplayTags tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
