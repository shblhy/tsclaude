import { describe, it } from 'node:test';
import assert from 'node:assert';
import { PluginManager, type Plugin } from './plugin_manager.js';

describe('PluginManager', () => {
  it('should register and load plugin', async () => {
    const manager = new PluginManager();
    let loaded = false;

    const plugin: Plugin = {
      name: 'test-plugin',
      version: '1.0.0',
      load: async () => {
        loaded = true;
      },
    };

    manager.register(plugin);
    await manager.loadAll();

    assert.strictEqual(loaded, true);
  });

  it('should unload plugin', async () => {
    const manager = new PluginManager();
    let unloaded = false;

    const plugin: Plugin = {
      name: 'test-plugin',
      version: '1.0.0',
      load: async () => {},
      unload: async () => {
        unloaded = true;
      },
    };

    manager.register(plugin);
    await manager.loadAll();
    await manager.unload('test-plugin');

    assert.strictEqual(unloaded, true);
  });

  it('should check plugin dependencies', async () => {
    const manager = new PluginManager();

    const plugin2: Plugin = {
      name: 'plugin2',
      version: '1.0.0',
      dependencies: ['plugin1'],
      load: async () => {},
    };

    manager.register(plugin2);

    try {
      await manager.loadAll();
      assert.fail('Should throw on missing dependency');
    } catch (e: any) {
      assert.ok(e.message.includes('dependency') || e.message.includes('not found'));
    }
  });

  it('should load plugins in dependency order', async () => {
    const manager = new PluginManager();
    const order: string[] = [];

    const plugin1: Plugin = {
      name: 'plugin1',
      version: '1.0.0',
      load: async () => { order.push('plugin1'); },
    };

    const plugin2: Plugin = {
      name: 'plugin2',
      version: '1.0.0',
      dependencies: ['plugin1'],
      load: async () => { order.push('plugin2'); },
    };

    manager.register(plugin1);
    manager.register(plugin2);
    await manager.loadAll();

    assert.deepStrictEqual(order, ['plugin1', 'plugin2']);
  });

  it('should get plugin by name', () => {
    const manager = new PluginManager();

    const plugin: Plugin = {
      name: 'test-plugin',
      version: '1.0.0',
      load: async () => {},
    };

    manager.register(plugin);
    const found = manager.get('test-plugin');

    assert.strictEqual(found?.name, 'test-plugin');
  });
});
