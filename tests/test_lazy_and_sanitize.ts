/**
 * 测试：lazy 工厂与 sanitizePath
 *
 * lazy: 延迟初始化工厂，首次调用才构造，后续返回缓存
 * sanitizePath: 路径名安全化（非字母数字替换为连字符，超长截断+哈希）
 *
 * 运行方式：npx tsx tests/test_lazy_and_sanitize.ts
 */
import { lazy } from '../src/infra/lazy.js';
import { sanitizePath } from '../src/infra/sanitize_path.js';
import { djb2Hash } from '../src/infra/hash_utils.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// lazy 基本行为
// ============================================================
{
  let callCount = 0;
  const getValue = lazy(() => { callCount++; return 42; });
  test('lazy 首次调用前工厂未执行', callCount === 0);
  const v1 = getValue();
  test('lazy 首次调用执行工厂', callCount === 1);
  test('lazy 返回正确值', v1 === 42);
  const v2 = getValue();
  test('lazy 第二次调用不再执行工厂', callCount === 1);
  test('lazy 第二次返回相同值', v2 === 42);
}

// ============================================================
// lazy 对象引用
// ============================================================
{
  const getObj = lazy(() => ({ a: 1 }));
  const o1 = getObj();
  const o2 = getObj();
  test('lazy 返回同一引用', o1 === o2);
}

// ============================================================
// lazy undefined/null 值也缓存
// ============================================================
{
  let callCount = 0;
  const getUndef = lazy(() => { callCount++; return undefined; });
  getUndef();
  getUndef();
  test('lazy undefined 值只调用一次', callCount === 1);
}

{
  let callCount = 0;
  const getNull = lazy(() => { callCount++; return null; });
  const v = getNull();
  getNull();
  test('lazy null 值只调用一次', callCount === 1);
  test('lazy null 值正确返回', v === null);
}

// ============================================================
// lazy 复杂类型
// ============================================================
{
  const getArr = lazy(() => [1, 2, 3]);
  test('lazy 数组类型', Array.isArray(getArr()));
  test('lazy 数组引用相同', getArr() === getArr());
}

{
  const getMap = lazy(() => new Map([['k', 'v']]));
  test('lazy Map 类型', getMap() instanceof Map);
  test('lazy Map 引用相同', getMap() === getMap());
}

// ============================================================
// lazy 工厂异常不缓存（允许重试）
// ============================================================
{
  let attempt = 0;
  const getVal = lazy(() => {
    attempt++;
    if (attempt === 1) throw new Error('first fail');
    return 'ok';
  });
  let threw = false;
  try { getVal(); } catch { threw = true; }
  test('lazy 首次异常抛出', threw);
  // 第二次应该重试
  const v = getVal();
  test('lazy 异常后重试成功', v === 'ok');
  test('lazy 异常后第二次不再调用', attempt === 2);
  // 第三次返回缓存
  getVal();
  test('lazy 成功后缓存', attempt === 2);
}

// ============================================================
// sanitizePath 基本
// ============================================================
{
  test('sanitizePath 字母数字不变', sanitizePath('abc123') === 'abc123');
  test('sanitizePath 空格替换', sanitizePath('hello world') === 'hello-world');
  test('sanitizePath 特殊字符替换', sanitizePath('/foo/bar.baz') === '-foo-bar-baz');
  test('sanitizePath 多种特殊字符', sanitizePath('a@b#c$d') === 'a-b-c-d');
}

// ============================================================
// sanitizePath 空字符串
// ============================================================
{
  test('sanitizePath 空字符串', sanitizePath('') === '');
}

// ============================================================
// sanitizePath 全特殊字符
// ============================================================
{
  test('sanitizePath 全特殊', sanitizePath('!@#$%') === '-----');
}

// ============================================================
// sanitizePath 长路径截断
// ============================================================
{
  const longName = 'a'.repeat(300);
  const result = sanitizePath(longName);
  test('sanitizePath 长路径不超过限制', result.length <= 250);
  // 截断后应包含哈希后缀
  const expectedHash = Math.abs(djb2Hash(longName)).toString(36);
  test('sanitizePath 长路径包含哈希', result.endsWith(expectedHash));
  test('sanitizePath 长路径以截断前缀开始', result.startsWith('a'.repeat(50)));
}

// ============================================================
// sanitizePath 恰好在边界
// ============================================================
{
  const exact = 'a'.repeat(200);
  test('sanitizePath 200 字符不截断', sanitizePath(exact) === exact);

  const over = 'a'.repeat(201);
  test('sanitizePath 201 字符截断', sanitizePath(over).length <= 250);
}

// ============================================================
// sanitizePath 中文/Unicode
// ============================================================
{
  const result = sanitizePath('项目/路径');
  test('sanitizePath Unicode 替换', !result.includes('项'));
  test('sanitizePath Unicode 结果', result === '-----');
}

// ============================================================
// sanitizePath 确定性
// ============================================================
{
  const name = 'some/complex path!@#with$%^special&*chars' + 'x'.repeat(300);
  test('sanitizePath 确定性', sanitizePath(name) === sanitizePath(name));
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nLazy + sanitizePath tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
