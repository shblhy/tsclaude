/**
 * TDD: HotkeyBindingManager - 快捷键绑定管理器
 *
 * 对应 Claude Code 的 keybindings/ 目录
 *
 * 核心能力：
 * - 注册快捷键到动作映射
 * - 用户自定义绑定覆盖默认绑定
 * - 解析按键字符串（ctrl+c, shift+tab, meta+m 等）
 * - 查找按键对应的动作
 * - 保留键（ctrl+c, ctrl+d）不可覆盖
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  HotkeyBindingManager,
  type HotkeyAction,
} from './hotkey_binding_manager.js';

describe('HotkeyBindingManager', () => {
  function makeManager() {
    return new HotkeyBindingManager();
  }

  it('should register a keybinding', () => {
    const mgr = makeManager();
    mgr.bind('ctrl+l', 'app:redraw');
    assert.equal(mgr.resolve('ctrl+l'), 'app:redraw');
  });

  it('should return null for unbound key', () => {
    const mgr = makeManager();
    assert.equal(mgr.resolve('ctrl+z'), null);
  });

  it('should allow user binding to override default', () => {
    const mgr = makeManager();
    mgr.bindDefault('ctrl+r', 'history:search');
    mgr.bindUser('ctrl+r', 'history:fuzzy');
    assert.equal(mgr.resolve('ctrl+r'), 'history:fuzzy');
  });

  it('should fall back to default if no user binding', () => {
    const mgr = makeManager();
    mgr.bindDefault('ctrl+r', 'history:search');
    assert.equal(mgr.resolve('ctrl+r'), 'history:search');
  });

  it('should prevent overriding reserved keys', () => {
    const mgr = makeManager();
    assert.throws(
      () => mgr.bindUser('ctrl+c', 'custom:action'),
      /reserved/i,
    );
  });

  it('should list all resolved bindings', () => {
    const mgr = makeManager();
    mgr.bindDefault('ctrl+l', 'app:redraw');
    mgr.bindDefault('ctrl+r', 'history:search');
    const all = mgr.listResolved();
    assert.ok(all['ctrl+l']);
    assert.ok(all['ctrl+r']);
  });

  it('should unbind a user binding', () => {
    const mgr = makeManager();
    mgr.bindDefault('ctrl+r', 'history:search');
    mgr.bindUser('ctrl+r', 'history:fuzzy');
    mgr.unbindUser('ctrl+r');
    assert.equal(mgr.resolve('ctrl+r'), 'history:search');
  });

  it('should find keys bound to a specific action', () => {
    const mgr = makeManager();
    mgr.bindDefault('ctrl+l', 'app:redraw');
    mgr.bindDefault('ctrl+shift+l', 'app:redraw');
    const keys = mgr.keysFor('app:redraw');
    assert.ok(keys.includes('ctrl+l'));
    assert.ok(keys.includes('ctrl+shift+l'));
  });

  it('should normalize key names to lowercase', () => {
    const mgr = makeManager();
    mgr.bind('Ctrl+L', 'app:redraw');
    assert.equal(mgr.resolve('ctrl+l'), 'app:redraw');
  });

  it('should load default bindings in bulk', () => {
    const mgr = makeManager();
    mgr.loadDefaults({
      'ctrl+c': 'app:interrupt',
      'ctrl+d': 'app:exit',
      'ctrl+l': 'app:redraw',
    });
    assert.equal(mgr.resolve('ctrl+c'), 'app:interrupt');
    assert.equal(mgr.resolve('ctrl+l'), 'app:redraw');
  });

  it('should identify reserved keys', () => {
    const mgr = makeManager();
    assert.equal(mgr.isReserved('ctrl+c'), true);
    assert.equal(mgr.isReserved('ctrl+d'), true);
    assert.equal(mgr.isReserved('ctrl+l'), false);
  });
});
