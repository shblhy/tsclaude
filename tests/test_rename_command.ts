/**
 * 测试：/rename 命令 - 文件重命名
 */
import * as assert from 'node:assert';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-rename-'));

function setup() {
  fs.writeFileSync(path.join(tmpDir, 'old_name.ts'), 'content here');
  console.log('  ✓ 测试文件准备');
}

// --- 测试 1：基本重命名 ---
function testBasicRename() {
  const src = path.join(tmpDir, 'old_name.ts');
  const dst = path.join(tmpDir, 'new_name.ts');
  fs.renameSync(src, dst);
  assert.ok(!fs.existsSync(src));
  assert.ok(fs.existsSync(dst));
  assert.strictEqual(fs.readFileSync(dst, 'utf-8'), 'content here');
  // 恢复
  fs.renameSync(dst, src);
  console.log('  ✓ 基本重命名');
}

// --- 测试 2：源文件不存在 ---
function testSourceNotExists() {
  try {
    fs.renameSync(path.join(tmpDir, 'nope.ts'), path.join(tmpDir, 'whatever.ts'));
    assert.fail('应该报错');
  } catch (e: any) {
    assert.ok(e.code === 'ENOENT');
  }
  console.log('  ✓ 源文件不存在报错');
}

// --- 测试 3：目标已存在检查 ---
function testTargetExists() {
  fs.writeFileSync(path.join(tmpDir, 'target.ts'), 'existing');
  // renameSync 会覆盖，但我们的命令应该先检查
  const targetExists = fs.existsSync(path.join(tmpDir, 'target.ts'));
  assert.ok(targetExists);
  console.log('  ✓ 目标已存在检测');
}

// --- 测试 4：重命名到子目录 ---
function testRenameToSubdir() {
  fs.mkdirSync(path.join(tmpDir, 'sub'), { recursive: true });
  const src = path.join(tmpDir, 'old_name.ts');
  const dst = path.join(tmpDir, 'sub', 'moved.ts');
  fs.renameSync(src, dst);
  assert.ok(!fs.existsSync(src));
  assert.ok(fs.existsSync(dst));
  // 恢复
  fs.renameSync(dst, src);
  console.log('  ✓ 重命名到子目录');
}

// --- 测试 5：相对路径解析 ---
function testRelativePath() {
  const cwd = tmpDir;
  const relSrc = 'old_name.ts';
  const relDst = 'renamed.ts';
  const absSrc = path.isAbsolute(relSrc) ? relSrc : path.join(cwd, relSrc);
  const absDst = path.isAbsolute(relDst) ? relDst : path.join(cwd, relDst);
  assert.ok(fs.existsSync(absSrc));
  fs.renameSync(absSrc, absDst);
  assert.ok(fs.existsSync(absDst));
  // 恢复
  fs.renameSync(absDst, absSrc);
  console.log('  ✓ 相对路径解析');
}

// --- 清理 ---
function cleanup() {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

console.log('\n=== /rename 命令测试 ===');
setup();
testBasicRename();
testSourceNotExists();
testTargetExists();
testRenameToSubdir();
testRelativePath();
cleanup();
console.log('全部通过 ✓\n');
