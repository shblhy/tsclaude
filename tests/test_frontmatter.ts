/**
 * 测试：简易 Frontmatter 解析与 Brace 展开
 *
 * 对应 Claude Code 的 frontmatterParser.ts（简化版）
 * 无 YAML 依赖的 frontmatter 解析 + glob brace 展开
 *
 * 运行方式：npx tsx tests/test_frontmatter.ts
 */
import {
  parseFrontmatter,
  expandBraces,
  splitPathInFrontmatter,
} from '../src/infra/frontmatter.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: parseFrontmatter 基本
// ============================================================
{
  const result = parseFrontmatter('---\ntitle: Hello\ndescription: World\n---\nContent here');
  test('解析 title', result.frontmatter.title === 'Hello');
  test('解析 description', result.frontmatter.description === 'World');
  test('内容正确', result.content === 'Content here');
}

// ============================================================
// Test 2: parseFrontmatter 无 frontmatter
// ============================================================
{
  const result = parseFrontmatter('Just content');
  test('无 frontmatter 空对象', Object.keys(result.frontmatter).length === 0);
  test('无 frontmatter 全部是 content', result.content === 'Just content');
}

// ============================================================
// Test 3: parseFrontmatter 空 frontmatter
// ============================================================
{
  const result = parseFrontmatter('---\n---\nContent');
  test('空 frontmatter', Object.keys(result.frontmatter).length === 0);
  test('空 frontmatter content', result.content === 'Content');
}

// ============================================================
// Test 4: parseFrontmatter 多行内容
// ============================================================
{
  const md = '---\nname: test\ntype: user\n---\nLine 1\nLine 2\nLine 3';
  const result = parseFrontmatter(md);
  test('多行 name', result.frontmatter.name === 'test');
  test('多行 type', result.frontmatter.type === 'user');
  test('多行内容', result.content === 'Line 1\nLine 2\nLine 3');
}

// ============================================================
// Test 5: parseFrontmatter 值带空格
// ============================================================
{
  const result = parseFrontmatter('---\ntitle: Hello World\n---\n');
  test('值带空格', result.frontmatter.title === 'Hello World');
}

// ============================================================
// Test 6: parseFrontmatter 带引号的值
// ============================================================
{
  const result = parseFrontmatter('---\ntitle: "Quoted Value"\n---\n');
  test('双引号值', result.frontmatter.title === 'Quoted Value');
}

// ============================================================
// Test 7: parseFrontmatter 单引号值
// ============================================================
{
  const result = parseFrontmatter("---\ntitle: 'Single Quoted'\n---\n");
  test('单引号值', result.frontmatter.title === 'Single Quoted');
}

// ============================================================
// Test 8: parseFrontmatter 连字符键
// ============================================================
{
  const result = parseFrontmatter('---\nallowed-tools: bash\nhide-from-slash-command-tool: true\n---\n');
  test('连字符键', result.frontmatter['allowed-tools'] === 'bash');
  test('连字符键 2', result.frontmatter['hide-from-slash-command-tool'] === 'true');
}

// ============================================================
// Test 9: parseFrontmatter 冒号在值中
// ============================================================
{
  const result = parseFrontmatter('---\nurl: https://example.com\n---\n');
  test('值中有冒号', result.frontmatter.url === 'https://example.com');
}

// ============================================================
// Test 10: expandBraces 基本
// ============================================================
{
  const result = expandBraces('src/*.{ts,tsx}');
  test('brace 展开长度', result.length === 2);
  test('brace 展开 ts', result[0] === 'src/*.ts');
  test('brace 展开 tsx', result[1] === 'src/*.tsx');
}

// ============================================================
// Test 11: expandBraces 无 brace
// ============================================================
{
  const result = expandBraces('src/*.ts');
  test('无 brace 原样', result.length === 1 && result[0] === 'src/*.ts');
}

// ============================================================
// Test 12: expandBraces 多层
// ============================================================
{
  const result = expandBraces('{a,b}/{c,d}');
  test('多层展开长度', result.length === 4);
  test('多层展开 a/c', result.includes('a/c'));
  test('多层展开 a/d', result.includes('a/d'));
  test('多层展开 b/c', result.includes('b/c'));
  test('多层展开 b/d', result.includes('b/d'));
}

// ============================================================
// Test 13: expandBraces 三选项
// ============================================================
{
  const result = expandBraces('*.{js,ts,tsx}');
  test('三选项长度', result.length === 3);
}

// ============================================================
// Test 14: splitPathInFrontmatter 字符串
// ============================================================
{
  const result = splitPathInFrontmatter('a, b, c');
  test('split 字符串', result.length === 3);
  test('split 值', result[0] === 'a' && result[1] === 'b' && result[2] === 'c');
}

// ============================================================
// Test 15: splitPathInFrontmatter 带 brace
// ============================================================
{
  const result = splitPathInFrontmatter('a, src/*.{ts,tsx}');
  test('split+brace 长度', result.length === 3);
  test('split+brace a', result[0] === 'a');
  test('split+brace ts', result[1] === 'src/*.ts');
  test('split+brace tsx', result[2] === 'src/*.tsx');
}

// ============================================================
// Test 16: splitPathInFrontmatter 数组
// ============================================================
{
  const result = splitPathInFrontmatter(['a', 'src/*.{ts,tsx}']);
  test('数组 split+brace', result.length === 3);
}

// ============================================================
// Test 17: splitPathInFrontmatter 空
// ============================================================
{
  test('空字符串', splitPathInFrontmatter('').length === 0);
  test('空数组', splitPathInFrontmatter([]).length === 0);
}

// ============================================================
// Test 18: splitPathInFrontmatter 逗号在 brace 内不分割
// ============================================================
{
  const result = splitPathInFrontmatter('src/*.{ts,tsx}, docs/*.md');
  test('brace 内逗号不分割', result.length === 3);
}

// ============================================================
// Test 19: parseFrontmatter 无尾换行
// ============================================================
{
  const result = parseFrontmatter('---\ntitle: Test\n---');
  test('无尾换行', result.frontmatter.title === 'Test');
}

// ============================================================
// Test 20: parseFrontmatter 键无值
// ============================================================
{
  const result = parseFrontmatter('---\nempty:\nfilled: yes\n---\n');
  test('键无值', result.frontmatter.empty === '');
  test('键有值', result.frontmatter.filled === 'yes');
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nFrontmatter tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
