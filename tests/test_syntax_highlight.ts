/**
 * 测试：简单语法高亮
 */

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

const RESET = '\x1b[0m';
const KEYWORD = '\x1b[0;34m';   // 蓝色：关键字
const STRING = '\x1b[0;33m';    // 黄色：字符串
const COMMENT = '\x1b[2m';      // 暗色：注释
const NUMBER = '\x1b[0;35m';    // 紫色：数字

const TS_KEYWORDS = new Set([
  'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while',
  'class', 'extends', 'import', 'export', 'from', 'default', 'new', 'this',
  'async', 'await', 'try', 'catch', 'throw', 'typeof', 'instanceof',
  'interface', 'type', 'enum', 'implements', 'public', 'private', 'static',
  'readonly', 'abstract', 'switch', 'case', 'break', 'continue',
  'true', 'false', 'null', 'undefined', 'void', 'super',
]);

/** 简单语法高亮 */
function highlightTS(line: string): string {
  // 处理注释
  if (line.trimStart().startsWith('//')) {
    return `${COMMENT}${line}${RESET}`;
  }

  let result = '';
  let i = 0;

  while (i < line.length) {
    // 字符串（单引号或双引号或反引号）
    if (line[i] === "'" || line[i] === '"' || line[i] === '`') {
      const quote = line[i];
      let j = i + 1;
      while (j < line.length && line[j] !== quote) {
        if (line[j] === '\\') j++; // 跳过转义
        j++;
      }
      j++; // 包含结束引号
      result += `${STRING}${line.slice(i, j)}${RESET}`;
      i = j;
      continue;
    }

    // 行内注释
    if (line[i] === '/' && line[i + 1] === '/') {
      result += `${COMMENT}${line.slice(i)}${RESET}`;
      break;
    }

    // 数字
    if (/[0-9]/.test(line[i]) && (i === 0 || !/[a-zA-Z_]/.test(line[i - 1]))) {
      let j = i;
      while (j < line.length && /[0-9.]/.test(line[j])) j++;
      result += `${NUMBER}${line.slice(i, j)}${RESET}`;
      i = j;
      continue;
    }

    // 标识符/关键字
    if (/[a-zA-Z_]/.test(line[i])) {
      let j = i;
      while (j < line.length && /[a-zA-Z0-9_]/.test(line[j])) j++;
      const word = line.slice(i, j);
      if (TS_KEYWORDS.has(word)) {
        result += `${KEYWORD}${word}${RESET}`;
      } else {
        result += word;
      }
      i = j;
      continue;
    }

    result += line[i];
    i++;
  }

  return result;
}

// --- 测试 1：关键字高亮 ---
{
  const result = highlightTS('const x = 1;');
  test('const 高亮', result.includes(`${KEYWORD}const${RESET}`));
}

// --- 测试 2：字符串高亮 ---
{
  const result = highlightTS("const s = 'hello';");
  test('字符串高亮', result.includes(`${STRING}'hello'${RESET}`));
}

// --- 测试 3：双引号字符串 ---
{
  const result = highlightTS('const s = "world";');
  test('双引号高亮', result.includes(`${STRING}"world"${RESET}`));
}

// --- 测试 4：注释高亮 ---
{
  const result = highlightTS('  // this is a comment');
  test('注释高亮', result.includes(`${COMMENT}`));
}

// --- 测试 5：行内注释 ---
{
  const result = highlightTS('const x = 1; // comment');
  test('行内注释', result.includes(`${COMMENT}// comment${RESET}`));
}

// --- 测试 6：数字高亮 ---
{
  const result = highlightTS('const x = 42;');
  test('数字高亮', result.includes(`${NUMBER}42${RESET}`));
}

// --- 测试 7：多关键字 ---
{
  const result = highlightTS('if (x) return true;');
  test('if 高亮', result.includes(`${KEYWORD}if${RESET}`));
  test('return 高亮', result.includes(`${KEYWORD}return${RESET}`));
  test('true 高亮', result.includes(`${KEYWORD}true${RESET}`));
}

// --- 测试 8：普通标识符不高亮 ---
{
  const result = highlightTS('myFunction(arg);');
  test('普通标识符', !result.includes(KEYWORD));
}

// --- 测试 9：空行 ---
{
  const result = highlightTS('');
  test('空行', result === '');
}

// --- 测试 10：转义字符串 ---
{
  const result = highlightTS("const s = 'it\\'s';");
  test('转义字符串', result.includes(STRING));
}

console.log(`\n=== 语法高亮测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
