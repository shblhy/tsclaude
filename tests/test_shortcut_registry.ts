/**
 * 快捷键注册表测试
 * 注册、查找、触发键盘快捷键
 *
 * 运行方式：npx tsx tests/test_shortcut_registry.ts
 */
import {
  ShortcutRegistry,
  type Shortcut,
  type ShortcutResult,
} from '../src/services/shortcut_registry.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

function runTests() {
  // 测试 1：注册并触发基础快捷键
  {
    const reg = new ShortcutRegistry();
    let triggered = false;
    reg.register({ key: 'ctrl+c', description: '中断', handler: () => { triggered = true; } });
    const result = reg.trigger('ctrl+c');
    assert('触发-成功', result.handled === true, `handled=${result.handled}`);
    assert('触发-handler执行', triggered === true);
  }

  // 测试 2：触发未注册快捷键返回 handled=false
  {
    const reg = new ShortcutRegistry();
    const result = reg.trigger('ctrl+z');
    assert('未注册-not handled', result.handled === false);
  }

  // 测试 3：注销快捷键后不再触发
  {
    const reg = new ShortcutRegistry();
    let count = 0;
    reg.register({ key: 'ctrl+s', description: '保存', handler: () => count++ });
    reg.trigger('ctrl+s');
    reg.unregister('ctrl+s');
    reg.trigger('ctrl+s');
    assert('注销-count仍为1', count === 1, `count=${count}`);
  }

  // 测试 4：大小写不敏感（ctrl+C = ctrl+c）
  {
    const reg = new ShortcutRegistry();
    let triggered = false;
    reg.register({ key: 'ctrl+c', description: '中断', handler: () => { triggered = true; } });
    reg.trigger('Ctrl+C');
    assert('大小写不敏感', triggered === true);
  }

  // 测试 5：getAll() 返回所有注册的快捷键
  {
    const reg = new ShortcutRegistry();
    reg.register({ key: 'ctrl+c', description: '中断', handler: () => {} });
    reg.register({ key: 'ctrl+r', description: '刷新', handler: () => {} });
    const all = reg.getAll();
    assert('getAll-数量2', all.length === 2, `len=${all.length}`);
  }

  // 测试 6：重复注册同一 key 覆盖旧 handler
  {
    const reg = new ShortcutRegistry();
    let log = '';
    reg.register({ key: 'ctrl+x', description: '旧', handler: () => { log += 'old'; } });
    reg.register({ key: 'ctrl+x', description: '新', handler: () => { log += 'new'; } });
    reg.trigger('ctrl+x');
    assert('重复注册-覆盖', log === 'new', `log=${log}`);
  }

  // 测试 7：handler 抛出异常时 result.error 有值
  {
    const reg = new ShortcutRegistry();
    reg.register({ key: 'ctrl+e', description: '错误', handler: () => { throw new Error('test error'); } });
    const result = reg.trigger('ctrl+e');
    assert('异常-handled=true', result.handled === true);
    assert('异常-error有值', result.error !== undefined, `err=${result.error}`);
  }

  // 测试 8：disabled 状态跳过执行
  {
    const reg = new ShortcutRegistry();
    let count = 0;
    reg.register({ key: 'ctrl+d', description: '删除', handler: () => count++, disabled: true });
    const result = reg.trigger('ctrl+d');
    assert('disabled-not handled', result.handled === false, `handled=${result.handled}`);
    assert('disabled-不执行', count === 0, `count=${count}`);
  }

  // 测试 9：setDisabled 动态切换
  {
    const reg = new ShortcutRegistry();
    let count = 0;
    reg.register({ key: 'ctrl+f', description: '查找', handler: () => count++ });
    reg.setDisabled('ctrl+f', true);
    reg.trigger('ctrl+f');
    reg.setDisabled('ctrl+f', false);
    reg.trigger('ctrl+f');
    assert('setDisabled-禁用后count=0再启用count=1', count === 1, `count=${count}`);
  }

  // 测试 10：search 按描述关键词查找快捷键
  {
    const reg = new ShortcutRegistry();
    reg.register({ key: 'ctrl+c', description: '中断当前操作', handler: () => {} });
    reg.register({ key: 'ctrl+r', description: '刷新视图', handler: () => {} });
    reg.register({ key: 'ctrl+s', description: '保存文件', handler: () => {} });
    const results = reg.search('刷新');
    assert('search-找到1个', results.length === 1, `len=${results.length}`);
    assert('search-正确key', results[0].key === 'ctrl+r', `key=${results[0].key}`);
  }

  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
