/**
 * TDD: ConfigFileIO - 配置文件读写层
 *
 * 对应 Claude Code 的配置文件 I/O 逻辑（~/.claude/config.json 等）
 *
 * 核心能力：
 * - 读取 JSON 配置文件
 * - 写入 JSON 配置文件（带格式化）
 * - 深度合并配置
 * - 获取/设置嵌套键值（dot notation）
 * - 删除配置键
 * - 配置文件不存在时返回默认值
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ConfigFileIO } from './config_file_io.js';

describe('ConfigFileIO', () => {
  it('should parse JSON config from string', () => {
    const io = new ConfigFileIO();
    const config = io.parse('{"theme":"dark","model":"claude-3"}');
    assert.equal(config['theme'], 'dark');
    assert.equal(config['model'], 'claude-3');
  });

  it('should serialize config to formatted JSON', () => {
    const io = new ConfigFileIO();
    const json = io.serialize({ theme: 'dark' });
    assert.ok(json.includes('"theme"'));
    assert.ok(json.includes('"dark"'));
    // Should be formatted (multi-line)
    assert.ok(json.includes('\n'));
  });

  it('should return empty object for empty/missing content', () => {
    const io = new ConfigFileIO();
    assert.deepEqual(io.parse(''), {});
    assert.deepEqual(io.parse('{}'), {});
  });

  it('should get nested value by dot notation', () => {
    const io = new ConfigFileIO();
    const config = { api: { key: 'abc123', timeout: 30 } };
    assert.equal(io.get(config, 'api.key'), 'abc123');
    assert.equal(io.get(config, 'api.timeout'), 30);
  });

  it('should return undefined for missing nested key', () => {
    const io = new ConfigFileIO();
    const config = { api: { key: 'abc' } };
    assert.equal(io.get(config, 'api.missing'), undefined);
    assert.equal(io.get(config, 'missing.key'), undefined);
  });

  it('should set nested value by dot notation', () => {
    const io = new ConfigFileIO();
    const config: Record<string, any> = {};
    io.set(config, 'api.key', 'newkey');
    assert.equal(config['api']['key'], 'newkey');
  });

  it('should delete a nested key', () => {
    const io = new ConfigFileIO();
    const config: Record<string, any> = { theme: 'dark', model: 'claude' };
    io.delete(config, 'theme');
    assert.equal(config['theme'], undefined);
    assert.equal(config['model'], 'claude');
  });

  it('should deep merge two configs', () => {
    const io = new ConfigFileIO();
    const base = { api: { timeout: 30 }, theme: 'light' };
    const override = { api: { key: 'abc' }, model: 'claude' };
    const merged = io.merge(base, override);
    assert.equal(merged['theme'], 'light');
    assert.equal(merged['model'], 'claude');
    assert.equal((merged['api'] as any)['timeout'], 30);
    assert.equal((merged['api'] as any)['key'], 'abc');
  });

  it('should override primitive values in merge', () => {
    const io = new ConfigFileIO();
    const base = { theme: 'light' };
    const override = { theme: 'dark' };
    const merged = io.merge(base, override);
    assert.equal(merged['theme'], 'dark');
  });

  it('should handle invalid JSON gracefully', () => {
    const io = new ConfigFileIO();
    assert.deepEqual(io.parse('{invalid json}'), {});
  });

  it('should list all top-level keys', () => {
    const io = new ConfigFileIO();
    const config = { theme: 'dark', model: 'claude', api: {} };
    const keys = io.keys(config);
    assert.deepEqual(keys.sort(), ['api', 'model', 'theme']);
  });
});
