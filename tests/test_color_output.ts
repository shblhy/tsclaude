// 彩色工具结果显示测试
// 运行方式：npx tsx tests/test_color_output.ts

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

// 模拟 REPL 中的颜色逻辑
const C = {
  error:  '\x1b[0;31m',
  dim:    '\x1b[2m',
  success:'\x1b[0;32m',
  toolRo: '\x1b[0;36m',
  toolRw: '\x1b[0;33m',
  reset:  '\x1b[0m',
};

const READ_ONLY_TOOLS = new Set(['Read', 'Glob', 'Grep', 'ListFiles', 'WebFetch']);

function getNameColor(toolName: string): string {
  return READ_ONLY_TOOLS.has(toolName) ? C.toolRo : C.toolRw;
}

function getResultColor(toolName: string, isError: boolean): string {
  if (isError) return C.error;
  return READ_ONLY_TOOLS.has(toolName) ? C.dim : C.success;
}

// Test 1: 只读工具用青色名称
{
  assert('Read-青色', getNameColor('Read') === C.toolRo);
  assert('Glob-青色', getNameColor('Glob') === C.toolRo);
  assert('Grep-青色', getNameColor('Grep') === C.toolRo);
  assert('ListFiles-青色', getNameColor('ListFiles') === C.toolRo);
  assert('WebFetch-青色', getNameColor('WebFetch') === C.toolRo);
}

// Test 2: 写操作工具用黄色名称
{
  assert('Bash-黄色', getNameColor('Bash') === C.toolRw);
  assert('Write-黄色', getNameColor('Write') === C.toolRw);
  assert('Edit-黄色', getNameColor('Edit') === C.toolRw);
  assert('NotebookEdit-黄色', getNameColor('NotebookEdit') === C.toolRw);
}

// Test 3: 只读工具结果用暗色
{
  assert('Read结果-暗色', getResultColor('Read', false) === C.dim);
  assert('Glob结果-暗色', getResultColor('Glob', false) === C.dim);
}

// Test 4: 写操作工具成功用绿色
{
  assert('Bash成功-绿色', getResultColor('Bash', false) === C.success);
  assert('Write成功-绿色', getResultColor('Write', false) === C.success);
  assert('Edit成功-绿色', getResultColor('Edit', false) === C.success);
}

// Test 5: 错误一律用红色
{
  assert('Read错误-红色', getResultColor('Read', true) === C.error);
  assert('Bash错误-红色', getResultColor('Bash', true) === C.error);
  assert('Write错误-红色', getResultColor('Write', true) === C.error);
}

// Test 6: ANSI 码格式正确
{
  assert('错误码-31', C.error.includes('31'));
  assert('暗色码-2m', C.dim.includes('2m'));
  assert('成功码-32', C.success.includes('32'));
  assert('青色码-36', C.toolRo.includes('36'));
  assert('黄色码-33', C.toolRw.includes('33'));
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
