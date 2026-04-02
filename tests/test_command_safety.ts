/**
 * 测试：Bash 命令安全检查（Destructive Command Warning）
 *
 * 对应 Claude Code 的 destructiveCommandWarning.ts
 * 检测 rm -rf、git push --force、git reset --hard 等危险命令
 *
 * 运行方式：npx tsx tests/test_command_safety.ts
 */
import {
  getDestructiveCommandWarning,
  isDestructiveCommand,
  type DestructivePattern,
} from '../src/services/command_safety.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: rm -rf 检测
// ============================================================
{
  test('rm -rf / 检测到', isDestructiveCommand('rm -rf /'));
  test('rm -rf . 检测到', isDestructiveCommand('rm -rf .'));
  test('rm -rf /tmp/foo 检测到', isDestructiveCommand('rm -rf /tmp/foo'));
  test('rm -r -f dir 检测到', isDestructiveCommand('rm -r -f dir'));
  test('rm --recursive --force 检测到', isDestructiveCommand('rm --recursive --force dir'));
  const w1 = getDestructiveCommandWarning('rm -rf /tmp');
  test('rm -rf 警告包含信息', w1 !== null && w1.includes('递归'));
}

// ============================================================
// Test 2: rm 安全命令不误报
// ============================================================
{
  test('rm file.txt 不触发', !isDestructiveCommand('rm file.txt'));
  test('rm -i file 不触发', !isDestructiveCommand('rm -i file.txt'));
  test('echo rm -rf 不触发', !isDestructiveCommand('echo "rm -rf /"'));
  test('git rm file 不触发', !isDestructiveCommand('git rm file.txt'));
}

// ============================================================
// Test 3: git push --force 检测
// ============================================================
{
  test('git push --force 检测到', isDestructiveCommand('git push --force'));
  test('git push -f 检测到', isDestructiveCommand('git push -f'));
  test('git push --force-with-lease 检测到', isDestructiveCommand('git push --force-with-lease'));
  test('git push origin main --force 检测到', isDestructiveCommand('git push origin main --force'));
  const w2 = getDestructiveCommandWarning('git push --force');
  test('git push --force 有警告', w2 !== null);
}

// ============================================================
// Test 4: git push 安全用法不误报
// ============================================================
{
  test('git push 不触发', !isDestructiveCommand('git push'));
  test('git push origin main 不触发', !isDestructiveCommand('git push origin main'));
}

// ============================================================
// Test 5: git reset --hard 检测
// ============================================================
{
  test('git reset --hard 检测到', isDestructiveCommand('git reset --hard'));
  test('git reset --hard HEAD 检测到', isDestructiveCommand('git reset --hard HEAD'));
  test('git reset --hard HEAD~1 检测到', isDestructiveCommand('git reset --hard HEAD~1'));
  const w3 = getDestructiveCommandWarning('git reset --hard');
  test('git reset --hard 有警告', w3 !== null);
}

// ============================================================
// Test 6: git reset 安全用法不误报
// ============================================================
{
  test('git reset 不触发', !isDestructiveCommand('git reset'));
  test('git reset --soft 不触发', !isDestructiveCommand('git reset --soft HEAD~1'));
  test('git reset file 不触发', !isDestructiveCommand('git reset file.txt'));
}

// ============================================================
// Test 7: git clean -f 检测
// ============================================================
{
  test('git clean -f 检测到', isDestructiveCommand('git clean -f'));
  test('git clean -fd 检测到', isDestructiveCommand('git clean -fd'));
  test('git clean -xfd 检测到', isDestructiveCommand('git clean -xfd'));
  const w4 = getDestructiveCommandWarning('git clean -f');
  test('git clean -f 有警告', w4 !== null);
}

// ============================================================
// Test 8: git clean dry-run 不误报
// ============================================================
{
  test('git clean -n 不触发', !isDestructiveCommand('git clean -n'));
  test('git clean --dry-run 不触发', !isDestructiveCommand('git clean --dry-run'));
  test('git clean -nf 不触发', !isDestructiveCommand('git clean -nf'));
}

// ============================================================
// Test 9: git stash drop/clear 检测
// ============================================================
{
  test('git stash drop 检测到', isDestructiveCommand('git stash drop'));
  test('git stash clear 检测到', isDestructiveCommand('git stash clear'));
  const w5 = getDestructiveCommandWarning('git stash drop');
  test('git stash drop 有警告', w5 !== null);
}

// ============================================================
// Test 10: git stash 安全用法不误报
// ============================================================
{
  test('git stash 不触发', !isDestructiveCommand('git stash'));
  test('git stash pop 不触发', !isDestructiveCommand('git stash pop'));
  test('git stash list 不触发', !isDestructiveCommand('git stash list'));
}

// ============================================================
// Test 11: git branch -D 检测
// ============================================================
{
  test('git branch -D 检测到', isDestructiveCommand('git branch -D feature'));
  test('git branch --delete --force 检测到', isDestructiveCommand('git branch --delete --force feature'));
  const w6 = getDestructiveCommandWarning('git branch -D main');
  test('git branch -D 有警告', w6 !== null);
}

// ============================================================
// Test 12: git checkout -- . 检测（丢弃更改）
// ============================================================
{
  test('git checkout -- . 检测到', isDestructiveCommand('git checkout -- .'));
  test('git checkout -- file 检测到', isDestructiveCommand('git checkout -- file.txt'));
  const w7 = getDestructiveCommandWarning('git checkout -- .');
  test('git checkout -- 有警告', w7 !== null);
}

// ============================================================
// Test 13: 数据库危险操作
// ============================================================
{
  test('DROP TABLE 检测到', isDestructiveCommand('psql -c "DROP TABLE users"'));
  test('TRUNCATE TABLE 检测到', isDestructiveCommand("mysql -e 'TRUNCATE TABLE logs'"));
  test('DROP DATABASE 检测到', isDestructiveCommand('DROP DATABASE mydb'));
}

// ============================================================
// Test 14: 系统级危险操作
// ============================================================
{
  test('mkfs 检测到', isDestructiveCommand('mkfs.ext4 /dev/sda1'));
  test('dd of=/dev 检测到', isDestructiveCommand('dd if=/dev/zero of=/dev/sda'));
  test('chmod -R 777 / 检测到', isDestructiveCommand('chmod -R 777 /'));
  test('chown -R 检测到', isDestructiveCommand('chown -R root:root /'));
}

// ============================================================
// Test 15: 管道和复合命令中的检测
// ============================================================
{
  test('管道后 rm -rf 检测到', isDestructiveCommand('echo test | rm -rf /tmp'));
  test('&& 后 git push -f 检测到', isDestructiveCommand('npm build && git push -f'));
  test('|| 后 rm -rf 检测到', isDestructiveCommand('test -d dir || rm -rf /'));
}

// ============================================================
// Test 16: getDestructiveCommandWarning 返回 null 对安全命令
// ============================================================
{
  test('ls 无警告', getDestructiveCommandWarning('ls -la') === null);
  test('cat 无警告', getDestructiveCommandWarning('cat file.txt') === null);
  test('git status 无警告', getDestructiveCommandWarning('git status') === null);
  test('git log 无警告', getDestructiveCommandWarning('git log --oneline') === null);
  test('npm install 无警告', getDestructiveCommandWarning('npm install') === null);
}

// ============================================================
// Test 17: kill/killall 检测
// ============================================================
{
  test('kill -9 检测到', isDestructiveCommand('kill -9 1234'));
  test('killall 检测到', isDestructiveCommand('killall node'));
}

// ============================================================
// Test 18: 多条警告优先级（返回第一个匹配）
// ============================================================
{
  const w = getDestructiveCommandWarning('rm -rf / && git push --force');
  test('复合命令有警告', w !== null);
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nCommand safety tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
