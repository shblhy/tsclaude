/**
 * CommandPattern 单元测试
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CommandInvoker, createCommand } from './command_pattern.js';

describe('CommandPattern', () => {
  it('execute 执行命令', () => {
    const invoker = new CommandInvoker();
    let value = 0;
    const cmd = createCommand(
      () => { value += 10; },
      () => { value -= 10; },
    );
    invoker.execute(cmd);
    assert.equal(value, 10);
  });

  it('undo 撤销上一条命令', () => {
    const invoker = new CommandInvoker();
    let value = 0;
    const cmd = createCommand(
      () => { value += 10; },
      () => { value -= 10; },
    );
    invoker.execute(cmd);
    invoker.undo();
    assert.equal(value, 0);
  });

  it('redo 重做已撤销的命令', () => {
    const invoker = new CommandInvoker();
    let value = 0;
    const cmd = createCommand(
      () => { value += 10; },
      () => { value -= 10; },
    );
    invoker.execute(cmd);
    invoker.undo();
    invoker.redo();
    assert.equal(value, 10);
  });

  it('多命令的 undo 栈顺序', () => {
    const invoker = new CommandInvoker();
    const log: string[] = [];
    invoker.execute(createCommand(() => log.push('A'), () => log.push('undo-A')));
    invoker.execute(createCommand(() => log.push('B'), () => log.push('undo-B')));
    invoker.undo();
    assert.equal(log[log.length - 1], 'undo-B');
    invoker.undo();
    assert.equal(log[log.length - 1], 'undo-A');
  });

  it('没有命令可撤销时不报错', () => {
    const invoker = new CommandInvoker();
    assert.doesNotThrow(() => invoker.undo());
  });

  it('没有命令可重做时不报错', () => {
    const invoker = new CommandInvoker();
    assert.doesNotThrow(() => invoker.redo());
  });

  it('execute 新命令后 redo 栈清空', () => {
    const invoker = new CommandInvoker();
    let value = 0;
    invoker.execute(createCommand(() => { value += 1; }, () => { value -= 1; }));
    invoker.undo();
    invoker.execute(createCommand(() => { value += 5; }, () => { value -= 5; }));
    // redo 栈应已清空，redo 无效
    invoker.redo();
    assert.equal(value, 5);
  });

  it('historySize 返回已执行命令数', () => {
    const invoker = new CommandInvoker();
    assert.equal(invoker.historySize, 0);
    invoker.execute(createCommand(() => {}, () => {}));
    invoker.execute(createCommand(() => {}, () => {}));
    assert.equal(invoker.historySize, 2);
  });
});
