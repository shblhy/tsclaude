/**
 * 测试：/deps 命令 - 项目依赖分析
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

let passed = 0, failed = 0;
function test(name: string, ok: boolean) {
  if (ok) { console.log(`  ✓ ${name}`); passed++; }
  else    { console.log(`  ✗ ${name}`); failed++; }
}

/** 解析 package.json 依赖 */
function parsePackageJson(content: string): {
  name: string;
  version: string;
  deps: Array<{ name: string; version: string; type: 'prod' | 'dev' | 'peer' | 'optional' }>;
} | null {
  try {
    const pkg = JSON.parse(content);
    const deps: Array<{ name: string; version: string; type: 'prod' | 'dev' | 'peer' | 'optional' }> = [];

    const collect = (obj: Record<string, string> | undefined, type: 'prod' | 'dev' | 'peer' | 'optional') => {
      if (!obj) return;
      for (const [name, version] of Object.entries(obj)) {
        deps.push({ name, version, type });
      }
    };

    collect(pkg.dependencies, 'prod');
    collect(pkg.devDependencies, 'dev');
    collect(pkg.peerDependencies, 'peer');
    collect(pkg.optionalDependencies, 'optional');

    return {
      name: pkg.name || '(unnamed)',
      version: pkg.version || '0.0.0',
      deps,
    };
  } catch {
    return null;
  }
}

/** 解析 requirements.txt */
function parseRequirementsTxt(content: string): Array<{ name: string; version: string }> {
  const deps: Array<{ name: string; version: string }> = [];
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('-')) continue;

    // 支持 name==version, name>=version, name~=version, name 等格式
    const match = trimmed.match(/^([a-zA-Z0-9_.-]+)\s*([><=~!]+\s*[\d.a-zA-Z*]+)?/);
    if (match) {
      deps.push({
        name: match[1],
        version: match[2]?.trim() || '*',
      });
    }
  }
  return deps;
}

/** 检测项目类型 */
function detectProjectType(dir: string): 'node' | 'python' | 'both' | 'unknown' {
  const hasPackageJson = fs.existsSync(path.join(dir, 'package.json'));
  const hasRequirements = fs.existsSync(path.join(dir, 'requirements.txt'));
  if (hasPackageJson && hasRequirements) return 'both';
  if (hasPackageJson) return 'node';
  if (hasRequirements) return 'python';
  return 'unknown';
}

/** 统计依赖数量 */
function countDeps(deps: Array<{ type?: string }>): { prod: number; dev: number; total: number } {
  let prod = 0, dev = 0;
  for (const d of deps) {
    if (d.type === 'dev') dev++;
    else prod++;
  }
  return { prod, dev, total: deps.length };
}

/** 检查版本约束类型 */
function getConstraintType(version: string): 'exact' | 'range' | 'any' | 'other' {
  if (version === '*' || version === 'latest') return 'any';
  if (/^\d+\.\d+\.\d+$/.test(version)) return 'exact';
  if (version.startsWith('^') || version.startsWith('~') || version.includes('>') || version.includes('<')) return 'range';
  return 'other';
}

// 创建测试目录
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-deps-'));

// --- 测试 1：解析 package.json ---
{
  const content = JSON.stringify({
    name: 'my-app',
    version: '1.0.0',
    dependencies: { express: '^4.18.0', lodash: '4.17.21' },
    devDependencies: { typescript: '^5.0.0', jest: '^29.0.0' },
  });
  const result = parsePackageJson(content);
  test('解析非空', result !== null);
  test('项目名', result?.name === 'my-app');
  test('版本号', result?.version === '1.0.0');
  test('依赖数量', result?.deps.length === 4);
  test('prod 依赖', result?.deps.filter(d => d.type === 'prod').length === 2);
  test('dev 依赖', result?.deps.filter(d => d.type === 'dev').length === 2);
}

// --- 测试 2：空 package.json ---
{
  const result = parsePackageJson('{}');
  test('空包名', result?.name === '(unnamed)');
  test('空版本', result?.version === '0.0.0');
  test('空依赖', result?.deps.length === 0);
}

// --- 测试 3：无效 JSON ---
{
  const result = parsePackageJson('not json');
  test('无效 JSON 返回 null', result === null);
}

// --- 测试 4：peer 和 optional 依赖 ---
{
  const content = JSON.stringify({
    name: 'lib',
    peerDependencies: { react: '>=16.0.0' },
    optionalDependencies: { fsevents: '^2.0.0' },
  });
  const result = parsePackageJson(content);
  test('peer 依赖', result?.deps.filter(d => d.type === 'peer').length === 1);
  test('optional 依赖', result?.deps.filter(d => d.type === 'optional').length === 1);
}

// --- 测试 5：解析 requirements.txt ---
{
  const content = 'flask==2.3.0\nrequests>=2.28.0\nnumpy\n# comment\n\npandas~=1.5.0\n';
  const result = parseRequirementsTxt(content);
  test('requirements 数量', result.length === 4);
  test('flask 版本', result[0].name === 'flask' && result[0].version === '==2.3.0');
  test('requests 版本', result[1].name === 'requests' && result[1].version === '>=2.28.0');
  test('numpy 无版本', result[2].name === 'numpy' && result[2].version === '*');
  test('pandas 版本', result[3].name === 'pandas' && result[3].version === '~=1.5.0');
}

// --- 测试 6：空 requirements.txt ---
{
  const result = parseRequirementsTxt('');
  test('空 requirements', result.length === 0);
}

// --- 测试 7：带注释和选项的 requirements.txt ---
{
  const content = '# dependencies\n-r base.txt\nDjango==4.2\n  # inline\ncelery>=5.0\n';
  const result = parseRequirementsTxt(content);
  test('忽略注释和选项', result.length === 2);
  test('Django', result[0].name === 'Django');
  test('celery', result[1].name === 'celery');
}

// --- 测试 8：检测项目类型 ---
{
  const nodeDir = path.join(tmpDir, 'node-proj');
  fs.mkdirSync(nodeDir);
  fs.writeFileSync(path.join(nodeDir, 'package.json'), '{}');
  test('Node 项目', detectProjectType(nodeDir) === 'node');

  const pyDir = path.join(tmpDir, 'py-proj');
  fs.mkdirSync(pyDir);
  fs.writeFileSync(path.join(pyDir, 'requirements.txt'), 'flask\n');
  test('Python 项目', detectProjectType(pyDir) === 'python');

  const bothDir = path.join(tmpDir, 'both-proj');
  fs.mkdirSync(bothDir);
  fs.writeFileSync(path.join(bothDir, 'package.json'), '{}');
  fs.writeFileSync(path.join(bothDir, 'requirements.txt'), '');
  test('双项目', detectProjectType(bothDir) === 'both');

  test('未知项目', detectProjectType(tmpDir) === 'unknown');
}

// --- 测试 9：统计依赖 ---
{
  const deps = [
    { type: 'prod' }, { type: 'prod' }, { type: 'dev' },
    { type: 'dev' }, { type: 'dev' }, { type: 'peer' },
  ];
  const result = countDeps(deps);
  test('prod 数', result.prod === 3); // peer counts as non-dev
  test('dev 数', result.dev === 3);
  test('总数', result.total === 6);
}

// --- 测试 10：版本约束类型 ---
{
  test('精确版本', getConstraintType('1.2.3') === 'exact');
  test('caret 范围', getConstraintType('^1.0.0') === 'range');
  test('tilde 范围', getConstraintType('~1.0.0') === 'range');
  test('any', getConstraintType('*') === 'any');
  test('latest', getConstraintType('latest') === 'any');
  test('>=范围', getConstraintType('>=2.0.0') === 'range');
  test('其他', getConstraintType('git+https://...') === 'other');
}

// --- 测试 11：实际文件读取 ---
{
  const pkgPath = path.join(tmpDir, 'package.json');
  fs.writeFileSync(pkgPath, JSON.stringify({
    name: 'test-proj',
    version: '2.0.0',
    dependencies: { axios: '^1.0.0' },
  }));
  const content = fs.readFileSync(pkgPath, 'utf-8');
  const result = parsePackageJson(content);
  test('文件读取', result?.name === 'test-proj');
  test('文件依赖', result?.deps.length === 1);
}

// 清理
fs.rmSync(tmpDir, { recursive: true });

console.log(`\n=== /deps 命令测试 ===`);
console.log(`结果: ${passed} 通过, ${failed} 失败`);
if (failed > 0) process.exit(1);
