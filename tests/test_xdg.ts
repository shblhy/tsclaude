/**
 * 测试：XDG 目录工具
 *
 * 对应 Claude Code 的 xdg.ts
 * XDG Base Directory 规范实现
 *
 * 运行方式：npx tsx tests/test_xdg.ts
 */
import {
  getXDGStateHome,
  getXDGCacheHome,
  getXDGDataHome,
  getUserBinDir,
} from '../src/infra/xdg.js';
import { join } from 'path';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

const HOME = '/test/home';

// ============================================================
// Test 1: getXDGStateHome 默认
// ============================================================
{
  const result = getXDGStateHome({ env: {}, homedir: HOME });
  test('state 默认', result === join(HOME, '.local', 'state'));
}

// ============================================================
// Test 2: getXDGStateHome 环境变量
// ============================================================
{
  const result = getXDGStateHome({ env: { XDG_STATE_HOME: '/custom/state' }, homedir: HOME });
  test('state 环境变量', result === '/custom/state');
}

// ============================================================
// Test 3: getXDGCacheHome 默认
// ============================================================
{
  const result = getXDGCacheHome({ env: {}, homedir: HOME });
  test('cache 默认', result === join(HOME, '.cache'));
}

// ============================================================
// Test 4: getXDGCacheHome 环境变量
// ============================================================
{
  const result = getXDGCacheHome({ env: { XDG_CACHE_HOME: '/custom/cache' }, homedir: HOME });
  test('cache 环境变量', result === '/custom/cache');
}

// ============================================================
// Test 5: getXDGDataHome 默认
// ============================================================
{
  const result = getXDGDataHome({ env: {}, homedir: HOME });
  test('data 默认', result === join(HOME, '.local', 'share'));
}

// ============================================================
// Test 6: getXDGDataHome 环境变量
// ============================================================
{
  const result = getXDGDataHome({ env: { XDG_DATA_HOME: '/custom/data' }, homedir: HOME });
  test('data 环境变量', result === '/custom/data');
}

// ============================================================
// Test 7: getUserBinDir
// ============================================================
{
  const result = getUserBinDir({ homedir: HOME });
  test('bin 目录', result === join(HOME, '.local', 'bin'));
}

// ============================================================
// Test 8: 不传参数使用系统默认
// ============================================================
{
  // 不传任何选项时，应使用 process.env 和 os.homedir()
  const state = getXDGStateHome();
  test('无参数 state 非空', typeof state === 'string' && state.length > 0);
  const cache = getXDGCacheHome();
  test('无参数 cache 非空', typeof cache === 'string' && cache.length > 0);
  const data = getXDGDataHome();
  test('无参数 data 非空', typeof data === 'string' && data.length > 0);
  const bin = getUserBinDir();
  test('无参数 bin 非空', typeof bin === 'string' && bin.length > 0);
}

// ============================================================
// Test 9: 环境变量优先于 homedir
// ============================================================
{
  const result = getXDGStateHome({
    env: { XDG_STATE_HOME: '/env/state' },
    homedir: '/should/not/use',
  });
  test('env 优先于 homedir', result === '/env/state');
}

// ============================================================
// Test 10: 路径格式
// ============================================================
{
  const state = getXDGStateHome({ env: {}, homedir: '/home/user' });
  const cache = getXDGCacheHome({ env: {}, homedir: '/home/user' });
  const data = getXDGDataHome({ env: {}, homedir: '/home/user' });
  test('state 以 homedir 开头', state.startsWith('/home/user'));
  test('cache 以 homedir 开头', cache.startsWith('/home/user'));
  test('data 以 homedir 开头', data.startsWith('/home/user'));
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nXDG tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
