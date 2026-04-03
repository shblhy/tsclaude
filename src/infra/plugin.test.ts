import { PluginManager, Plugin } from './plugin';

class TestPlugin implements Plugin {
  name: string;
  version: string;
  installed = false;

  constructor(name: string, version: string = '1.0.0') {
    this.name = name;
    this.version = version;
  }

  async install(): Promise<void> {
    this.installed = true;
  }

  async uninstall(): Promise<void> {
    this.installed = false;
  }
}

async function test(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}`);
    console.error(`  ${e.message}`);
    process.exit(1);
  }
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

async function main() {
  await test('should register plugin', async () => {
    const manager = new PluginManager();
    const plugin = new TestPlugin('test');
    await manager.register(plugin);
    assert(manager.get('test') === plugin, 'Plugin not found');
    assert(plugin.installed === true, 'Plugin not installed');
  });

  await test('should throw on duplicate registration', async () => {
    const manager = new PluginManager();
    const plugin1 = new TestPlugin('test');
    const plugin2 = new TestPlugin('test');
    await manager.register(plugin1);
    try {
      await manager.register(plugin2);
      throw new Error('Should have thrown');
    } catch (e: any) {
      assert(e.message.includes('already registered'), 'Wrong error message');
    }
  });

  await test('should unregister plugin', async () => {
    const manager = new PluginManager();
    const plugin = new TestPlugin('test');
    await manager.register(plugin);
    await manager.unregister('test');
    assert(manager.get('test') === undefined, 'Plugin still exists');
    assert(plugin.installed === false, 'Plugin still installed');
  });

  await test('should throw when unregistering non-existent plugin', async () => {
    const manager = new PluginManager();
    try {
      await manager.unregister('nonexistent');
      throw new Error('Should have thrown');
    } catch (e: any) {
      assert(e.message.includes('not found'), 'Wrong error message');
    }
  });

  await test('should list all plugins', async () => {
    const manager = new PluginManager();
    const plugin1 = new TestPlugin('test1');
    const plugin2 = new TestPlugin('test2');
    await manager.register(plugin1);
    await manager.register(plugin2);
    const list = manager.list();
    assert(list.length === 2, 'Wrong list length');
    assert(list.includes(plugin1), 'Plugin1 not in list');
    assert(list.includes(plugin2), 'Plugin2 not in list');
  });

  console.log('✅ All tests passed');
}

main();
