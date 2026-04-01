/**
 * 测试：/theme 命令 - 终端配色切换
 */

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

interface Theme {
  name: string;
  colors: {
    prompt: string;
    assist: string;
    warn: string;
    error: string;
    dim: string;
    success: string;
    toolRo: string;
    toolRw: string;
    reset: string;
  };
}

const THEMES: Record<string, Theme> = {
  default: {
    name: 'default',
    colors: {
      prompt: '\x1b[1;36m❯ \x1b[0m',
      assist: '\x1b[0;32m',
      warn:   '\x1b[1;33m',
      error:  '\x1b[0;31m',
      dim:    '\x1b[2m',
      success:'\x1b[0;32m',
      toolRo: '\x1b[0;36m',
      toolRw: '\x1b[0;33m',
      reset:  '\x1b[0m',
    },
  },
  ocean: {
    name: 'ocean',
    colors: {
      prompt: '\x1b[1;34m❯ \x1b[0m',
      assist: '\x1b[0;34m',
      warn:   '\x1b[1;35m',
      error:  '\x1b[0;31m',
      dim:    '\x1b[2m',
      success:'\x1b[0;36m',
      toolRo: '\x1b[0;34m',
      toolRw: '\x1b[0;35m',
      reset:  '\x1b[0m',
    },
  },
  forest: {
    name: 'forest',
    colors: {
      prompt: '\x1b[1;32m❯ \x1b[0m',
      assist: '\x1b[0;32m',
      warn:   '\x1b[0;33m',
      error:  '\x1b[0;31m',
      dim:    '\x1b[2m',
      success:'\x1b[0;32m',
      toolRo: '\x1b[0;32m',
      toolRw: '\x1b[0;33m',
      reset:  '\x1b[0m',
    },
  },
  mono: {
    name: 'mono',
    colors: {
      prompt: '\x1b[1m❯ \x1b[0m',
      assist: '\x1b[0m',
      warn:   '\x1b[1m',
      error:  '\x1b[1m',
      dim:    '\x1b[2m',
      success:'\x1b[0m',
      toolRo: '\x1b[2m',
      toolRw: '\x1b[1m',
      reset:  '\x1b[0m',
    },
  },
};

// --- 测试 1：主题列表 ---
{
  const names = Object.keys(THEMES);
  test('有 default', names.includes('default'));
  test('有 ocean', names.includes('ocean'));
  test('有 forest', names.includes('forest'));
  test('有 mono', names.includes('mono'));
  test('至少4个主题', names.length >= 4);
}

// --- 测试 2：主题结构 ---
{
  for (const [name, theme] of Object.entries(THEMES)) {
    test(`${name} 有 name`, theme.name === name);
    test(`${name} 有 prompt`, typeof theme.colors.prompt === 'string');
    test(`${name} 有 reset`, theme.colors.reset === '\x1b[0m');
  }
}

// --- 测试 3：切换主题 ---
{
  let currentTheme = 'default';
  const switchTheme = (name: string): boolean => {
    if (!(name in THEMES)) return false;
    currentTheme = name;
    return true;
  };
  test('切换 ocean', switchTheme('ocean') && currentTheme === 'ocean');
  test('切换 mono', switchTheme('mono') && currentTheme === 'mono');
  test('无效主题', !switchTheme('invalid'));
}

// --- 测试 4：颜色不同 ---
{
  test('default ≠ ocean assist', THEMES.default.colors.assist !== THEMES.ocean.colors.assist);
  test('default ≠ mono assist', THEMES.default.colors.assist !== THEMES.mono.colors.assist);
}

console.log(`\n=== /theme 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
