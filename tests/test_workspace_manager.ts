/**
 * 测试工作目录管理 - /add-dir 命令
 *
 * 对应 Claude Code 的 src/commands/add-dir/
 * 管理多个工作目录，让 AI 可以访问多个目录中的文件
 *
 * 运行方式：npx tsx tests/test_workspace_manager.ts
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

// ── 测试辅助 ─────────────────────────────────────────────────
let passed = 0;
let failed = 0;
function assert(cond: boolean, msg: string) {
  if (cond) { passed++; }
  else { failed++; console.error(`  FAIL: ${msg}`); }
}

// ── 临时目录 ────────────────────────────────────────────────
const tmpBase = path.join(os.tmpdir(), `tsclaude-workspace-test-${Date.now()}`);
const dir1 = path.join(tmpBase, 'project-a');
const dir2 = path.join(tmpBase, 'project-b');
const dir3 = path.join(tmpBase, 'project-c');
const subDir = path.join(dir1, 'src');
const filePath = path.join(tmpBase, 'some-file.txt');

function setup() {
  fs.mkdirSync(dir1, { recursive: true });
  fs.mkdirSync(dir2, { recursive: true });
  fs.mkdirSync(dir3, { recursive: true });
  fs.mkdirSync(subDir, { recursive: true });
  fs.writeFileSync(filePath, 'not a directory');
}

function cleanup() {
  try { fs.rmSync(tmpBase, { recursive: true, force: true }); } catch {}
}

// ── 导入模块 ────────────────────────────────────────────────
async function runTests() {
  const { WorkspaceManager, validateDirectory } =
    await import('../src/services/workspace_manager.js');

  setup();

  // === Test 1: 初始化 - 主 cwd ===
  console.log('Test 1: 初始化 - 主 cwd');
  const mgr = new WorkspaceManager(dir1);
  assert(mgr.getPrimaryCwd() === dir1, '主 cwd 应为 dir1');
  assert(mgr.getAdditionalDirs().length === 0, '初始无额外目录');

  // === Test 2: getAllDirs 包含主 cwd ===
  console.log('Test 2: getAllDirs 包含主 cwd');
  const allDirs = mgr.getAllDirs();
  assert(allDirs.length === 1, '应有 1 个目录');
  assert(allDirs[0] === dir1, '应为主 cwd');

  // === Test 3: 添加工作目录 ===
  console.log('Test 3: 添加工作目录');
  const r1 = mgr.addDir(dir2);
  assert(r1.success === true, '添加成功');
  assert(mgr.getAdditionalDirs().length === 1, '额外目录数为 1');
  assert(mgr.getAllDirs().length === 2, '总目录数为 2');

  // === Test 4: 添加重复目录 ===
  console.log('Test 4: 添加重复目录');
  const r2 = mgr.addDir(dir2);
  assert(r2.success === false, '重复添加应失败');
  assert(r2.reason === 'already_added', '原因应为 already_added');
  assert(mgr.getAdditionalDirs().length === 1, '数量不变');

  // === Test 5: 添加主 cwd 自身 ===
  console.log('Test 5: 添加主 cwd 自身');
  const r3 = mgr.addDir(dir1);
  assert(r3.success === false, '添加主 cwd 应失败');
  assert(r3.reason === 'already_in_workspace', '原因应为 already_in_workspace');

  // === Test 6: 添加已在工作目录下的子目录 ===
  console.log('Test 6: 添加已在工作目录下的子目录');
  const r4 = mgr.addDir(subDir);
  assert(r4.success === false, '添加子目录应失败');
  assert(r4.reason === 'already_in_workspace', '子目录已在工作空间中');

  // === Test 7: 添加多个目录 ===
  console.log('Test 7: 添加多个目录');
  mgr.addDir(dir3);
  assert(mgr.getAllDirs().length === 3, '总目录数为 3');

  // === Test 8: 删除工作目录 ===
  console.log('Test 8: 删除工作目录');
  const removed = mgr.removeDir(dir2);
  assert(removed === true, '删除成功');
  assert(mgr.getAdditionalDirs().length === 1, '剩余 1 个额外目录');

  // === Test 9: 删除不存在的目录 ===
  console.log('Test 9: 删除不存在的目录');
  const notRemoved = mgr.removeDir('/nonexistent');
  assert(notRemoved === false, '删除不存在的目录应返回 false');

  // === Test 10: 不能删除主 cwd ===
  console.log('Test 10: 不能删除主 cwd');
  const removePrimary = mgr.removeDir(dir1);
  assert(removePrimary === false, '不能删除主 cwd');

  // === Test 11: isInWorkspace 判断 ===
  console.log('Test 11: isInWorkspace 判断');
  assert(mgr.isInWorkspace(dir1) === true, '主 cwd 在工作空间中');
  assert(mgr.isInWorkspace(subDir) === true, '子目录在工作空间中');
  assert(mgr.isInWorkspace(dir3) === true, '已添加的目录在工作空间中');
  assert(mgr.isInWorkspace(dir2) === false, '已删除的目录不在工作空间中');
  assert(mgr.isInWorkspace('/some/random/path') === false, '随机路径不在工作空间中');

  // === Test 12: isInWorkspace - 额外目录的子路径 ===
  console.log('Test 12: isInWorkspace - 额外目录的子路径');
  const subOfDir3 = path.join(dir3, 'deep', 'nested');
  assert(mgr.isInWorkspace(subOfDir3) === true, '额外目录的子路径在工作空间中');

  // === Test 13: validateDirectory - 存在的目录 ===
  console.log('Test 13: validateDirectory - 存在的目录');
  const v1 = validateDirectory(dir2);
  assert(v1.valid === true, '存在的目录验证通过');

  // === Test 14: validateDirectory - 不存在的路径 ===
  console.log('Test 14: validateDirectory - 不存在的路径');
  const v2 = validateDirectory(path.join(tmpBase, 'nonexistent'));
  assert(v2.valid === false, '不存在的路径验证失败');
  assert(v2.reason === 'not_found', '原因应为 not_found');

  // === Test 15: validateDirectory - 文件而非目录 ===
  console.log('Test 15: validateDirectory - 文件而非目录');
  const v3 = validateDirectory(filePath);
  assert(v3.valid === false, '文件验证失败');
  assert(v3.reason === 'not_a_directory', '原因应为 not_a_directory');

  // === Test 16: validateDirectory - 空路径 ===
  console.log('Test 16: validateDirectory - 空路径');
  const v4 = validateDirectory('');
  assert(v4.valid === false, '空路径验证失败');
  assert(v4.reason === 'empty_path', '原因应为 empty_path');

  // === Test 17: ~ 路径展开 ===
  console.log('Test 17: ~ 路径展开');
  const v5 = validateDirectory('~');
  assert(v5.valid === true, '~ 应展开为 home 目录');

  // === Test 18: 格式化工作目录列表 ===
  console.log('Test 18: 格式化工作目录列表');
  const summary = mgr.formatSummary();
  assert(summary.includes(dir1), '摘要包含主 cwd');
  assert(summary.includes(dir3), '摘要包含额外目录');
  assert(summary.includes('主目录') || summary.includes('primary'), '摘要标注主目录');

  // === Test 19: 路径规范化 - 尾部斜杠 ===
  console.log('Test 19: 路径规范化 - 尾部斜杠');
  const mgr2 = new WorkspaceManager(dir1);
  const r5 = mgr2.addDir(dir2 + '/');
  assert(r5.success === true, '带尾部斜杠的路径应成功');
  const r6 = mgr2.addDir(dir2);
  assert(r6.success === false, '规范化后应判断为重复');

  // === Test 20: reset 清除所有额外目录 ===
  console.log('Test 20: reset 清除所有额外目录');
  mgr2.addDir(dir3);
  assert(mgr2.getAdditionalDirs().length === 2, 'reset 前有 2 个额外目录');
  mgr2.reset();
  assert(mgr2.getAdditionalDirs().length === 0, 'reset 后无额外目录');
  assert(mgr2.getPrimaryCwd() === dir1, 'reset 后主 cwd 不变');

  cleanup();

  // ── 结果 ───────────────────────────────────────────────────
  console.log(`\n=== 结果: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(e => {
  console.error(e);
  cleanup();
  process.exit(1);
});
