import { describe, it, expect, beforeEach } from 'bun:test';
import { PluginLoader } from './plugin_loader.js';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

describe('PluginLoader', () => {
  let tempDir: string;
  let loader: PluginLoader;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'plugin-test-'));
    loader = new PluginLoader(tempDir);
  });

  it('lists no plugins in empty directory', () => {
    const plugins = loader.discoverPlugins();
    expect(plugins).toEqual([]);
  });

  it('discovers plugins by package.json', () => {
    const pluginDir = path.join(tempDir, 'my-plugin');
    fs.mkdirSync(pluginDir);
    fs.writeFileSync(path.join(pluginDir, 'package.json'), JSON.stringify({
      name: 'my-plugin',
      version: '1.0.0',
      tsclaude: { type: 'tool' },
    }));
    const plugins = loader.discoverPlugins();
    expect(plugins.length).toBe(1);
    expect(plugins[0].name).toBe('my-plugin');
  });

  it('validates plugin metadata', () => {
    const valid = loader.validatePlugin({ name: 'test', version: '1.0.0', type: 'tool' });
    expect(valid).toBe(true);
    const invalid = loader.validatePlugin({ name: '', version: '1.0.0', type: 'tool' });
    expect(invalid).toBe(false);
  });
});
