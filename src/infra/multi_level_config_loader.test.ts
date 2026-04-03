/**
 * TDD: MultiLevelConfigLoader - 六层配置优先级加载器
 *
 * 对应 Claude Code 的六层配置优先级（从高到低）：
 * 1. policySettings（企业 MDM，最高优先级，不可覆盖）
 * 2. flagSettings（命令行参数）
 * 3. userSettings（用户全局配置）
 * 4. projectSettings（项目共享配置）
 * 5. localSettings（项目本地配置）
 * 6. command（运行时覆盖，最低优先级）
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MultiLevelConfigLoader,
  ConfigLayer,
} from './multi_level_config_loader.js';

describe('MultiLevelConfigLoader', () => {
  it('单层配置直接返回其值', () => {
    const loader = new MultiLevelConfigLoader();
    loader.setLayer(ConfigLayer.User, { theme: 'dark', model: 'sonnet' });
    assert.strictEqual(loader.get('theme'), 'dark');
    assert.strictEqual(loader.get('model'), 'sonnet');
  });

  it('高优先级层覆盖低优先级层', () => {
    const loader = new MultiLevelConfigLoader();
    loader.setLayer(ConfigLayer.Command, { model: 'haiku' });
    loader.setLayer(ConfigLayer.Flag, { model: 'opus' }); // Flag > Command
    assert.strictEqual(loader.get('model'), 'opus');
  });

  it('Policy 层最高优先级，覆盖所有', () => {
    const loader = new MultiLevelConfigLoader();
    loader.setLayer(ConfigLayer.Command, { allowedTools: ['Bash'] });
    loader.setLayer(ConfigLayer.Flag, { allowedTools: ['Read'] });
    loader.setLayer(ConfigLayer.User, { allowedTools: ['Write'] });
    loader.setLayer(ConfigLayer.Policy, { allowedTools: ['Glob'] });
    assert.deepStrictEqual(loader.get('allowedTools'), ['Glob']);
  });

  it('低优先级的键在高优先级未设置时仍可访问', () => {
    const loader = new MultiLevelConfigLoader();
    loader.setLayer(ConfigLayer.User, { fontSize: 14 });
    loader.setLayer(ConfigLayer.Flag, { model: 'opus' }); // Flag 没设 fontSize
    assert.strictEqual(loader.get('fontSize'), 14);
    assert.strictEqual(loader.get('model'), 'opus');
  });

  it('getEffective 返回完整合并配置及来源说明', () => {
    const loader = new MultiLevelConfigLoader();
    loader.setLayer(ConfigLayer.User, { theme: 'dark' });
    loader.setLayer(ConfigLayer.Flag, { model: 'opus' });
    const effective = loader.getEffective();
    assert.strictEqual(effective['theme'], 'dark');
    assert.strictEqual(effective['model'], 'opus');
  });

  it('getLayerValue 获取指定层的原始值', () => {
    const loader = new MultiLevelConfigLoader();
    loader.setLayer(ConfigLayer.User, { model: 'haiku' });
    loader.setLayer(ConfigLayer.Flag, { model: 'opus' });
    assert.strictEqual(loader.getLayerValue(ConfigLayer.User, 'model'), 'haiku');
    assert.strictEqual(loader.getLayerValue(ConfigLayer.Flag, 'model'), 'opus');
  });

  it('getSource 返回某个 key 的来源层名称', () => {
    const loader = new MultiLevelConfigLoader();
    loader.setLayer(ConfigLayer.User, { theme: 'dark' });
    loader.setLayer(ConfigLayer.Flag, { model: 'opus' });
    assert.strictEqual(loader.getSource('theme'), ConfigLayer.User);
    assert.strictEqual(loader.getSource('model'), ConfigLayer.Flag);
  });

  it('getSource 对未设置的 key 返回 null', () => {
    const loader = new MultiLevelConfigLoader();
    assert.strictEqual(loader.getSource('nonexistent'), null);
  });

  it('clearLayer 清除指定层后使用下一层', () => {
    const loader = new MultiLevelConfigLoader();
    loader.setLayer(ConfigLayer.User, { model: 'haiku' });
    loader.setLayer(ConfigLayer.Flag, { model: 'opus' });
    loader.clearLayer(ConfigLayer.Flag);
    assert.strictEqual(loader.get('model'), 'haiku');
  });

  it('Policy 层设置的 key 被标记为锁定，getIsLocked 返回 true', () => {
    const loader = new MultiLevelConfigLoader();
    loader.setLayer(ConfigLayer.Policy, { disableBypass: true });
    assert.strictEqual(loader.isLocked('disableBypass'), true);
    assert.strictEqual(loader.isLocked('other'), false);
  });

  it('六层顺序完整覆盖验证', () => {
    const loader = new MultiLevelConfigLoader();
    loader.setLayer(ConfigLayer.Command, { x: 'command' });
    loader.setLayer(ConfigLayer.Local, { x: 'local' });
    loader.setLayer(ConfigLayer.Project, { x: 'project' });
    loader.setLayer(ConfigLayer.User, { x: 'user' });
    loader.setLayer(ConfigLayer.Flag, { x: 'flag' });
    loader.setLayer(ConfigLayer.Policy, { x: 'policy' });
    assert.strictEqual(loader.get('x'), 'policy');
  });
});
