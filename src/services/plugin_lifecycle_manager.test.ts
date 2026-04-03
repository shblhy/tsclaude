/**
 * PluginLifecycleManager 单元测试
 * TDD: 先写测试
 *
 * 插件生命周期管理器：注册、初始化、启用/禁用、卸载插件
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PluginLifecycleManager, PluginStatus, type Plugin } from './plugin_lifecycle_manager.js';

describe('PluginLifecycleManager', () => {
  const makePlugin = (id: string): Plugin => ({
    id,
    name: `Plugin ${id}`,
    version: '1.0.0',
    initialize: async () => {},
    dispose: async () => {},
  });

  describe('register', () => {
    it('registers a plugin and status is Registered', () => {
      const mgr = new PluginLifecycleManager();
      mgr.register(makePlugin('p1'));
      assert.equal(mgr.getStatus('p1'), PluginStatus.Registered);
    });

    it('throws when registering duplicate plugin id', () => {
      const mgr = new PluginLifecycleManager();
      mgr.register(makePlugin('p1'));
      assert.throws(() => mgr.register(makePlugin('p1')));
    });

    it('returns false for isEnabled before initialize', () => {
      const mgr = new PluginLifecycleManager();
      mgr.register(makePlugin('p1'));
      assert.equal(mgr.isEnabled('p1'), false);
    });
  });

  describe('initialize', () => {
    it('initializes plugin and status becomes Active', async () => {
      const mgr = new PluginLifecycleManager();
      mgr.register(makePlugin('p1'));
      await mgr.initialize('p1');
      assert.equal(mgr.getStatus('p1'), PluginStatus.Active);
      assert.equal(mgr.isEnabled('p1'), true);
    });

    it('calls plugin initialize hook', async () => {
      let called = false;
      const mgr = new PluginLifecycleManager();
      const plugin = makePlugin('p1');
      plugin.initialize = async () => { called = true; };
      mgr.register(plugin);
      await mgr.initialize('p1');
      assert.equal(called, true);
    });

    it('throws when initializing unregistered plugin', async () => {
      const mgr = new PluginLifecycleManager();
      await assert.rejects(() => mgr.initialize('unknown'));
    });
  });

  describe('disable / enable', () => {
    it('disabling active plugin changes status to Disabled', async () => {
      const mgr = new PluginLifecycleManager();
      mgr.register(makePlugin('p1'));
      await mgr.initialize('p1');
      mgr.disable('p1');
      assert.equal(mgr.getStatus('p1'), PluginStatus.Disabled);
      assert.equal(mgr.isEnabled('p1'), false);
    });

    it('re-enabling disabled plugin restores Active status', async () => {
      const mgr = new PluginLifecycleManager();
      mgr.register(makePlugin('p1'));
      await mgr.initialize('p1');
      mgr.disable('p1');
      mgr.enable('p1');
      assert.equal(mgr.getStatus('p1'), PluginStatus.Active);
      assert.equal(mgr.isEnabled('p1'), true);
    });
  });

  describe('unregister', () => {
    it('calls dispose hook and removes plugin', async () => {
      let disposed = false;
      const mgr = new PluginLifecycleManager();
      const plugin = makePlugin('p1');
      plugin.dispose = async () => { disposed = true; };
      mgr.register(plugin);
      await mgr.initialize('p1');
      await mgr.unregister('p1');
      assert.equal(disposed, true);
      assert.equal(mgr.getStatus('p1'), undefined);
    });
  });

  describe('listPlugins', () => {
    it('returns empty list when no plugins', () => {
      const mgr = new PluginLifecycleManager();
      assert.equal(mgr.listPlugins().length, 0);
    });

    it('lists all registered plugins', async () => {
      const mgr = new PluginLifecycleManager();
      mgr.register(makePlugin('p1'));
      mgr.register(makePlugin('p2'));
      await mgr.initialize('p1');
      const list = mgr.listPlugins();
      assert.equal(list.length, 2);
      const ids = list.map((e) => e.id);
      assert.ok(ids.includes('p1'));
      assert.ok(ids.includes('p2'));
    });
  });
});
