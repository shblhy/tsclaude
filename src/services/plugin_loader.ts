/**
 * PluginLoader - 插件加载器
 * 发现和验证插件元数据
 */
import * as fs from 'node:fs';
import * as path from 'node:path';

export interface PluginMetadata {
  name: string;
  version: string;
  type: 'tool' | 'formatter' | 'extension';
  description?: string;
  entryPoint?: string;
}

export class PluginLoader {
  private pluginsDir: string;

  constructor(pluginsDir?: string) {
    this.pluginsDir = pluginsDir || path.join(process.cwd(), '.tsclaude', 'plugins');
  }

  discoverPlugins(): PluginMetadata[] {
    if (!fs.existsSync(this.pluginsDir)) return [];
    const plugins: PluginMetadata[] = [];
    const entries = fs.readdirSync(this.pluginsDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const pkgPath = path.join(this.pluginsDir, entry.name, 'package.json');
      if (!fs.existsSync(pkgPath)) continue;
      try {
        const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
        const tsclaudeConfig = pkg.tsclaude ?? {};
        const meta: PluginMetadata = {
          name: pkg.name ?? entry.name,
          version: pkg.version ?? '0.0.0',
          type: tsclaudeConfig.type ?? 'extension',
          description: pkg.description,
          entryPoint: tsclaudeConfig.main ?? pkg.main,
        };
        if (this.validatePlugin(meta)) plugins.push(meta);
      } catch {
        // ignore invalid plugins
      }
    }
    return plugins;
  }

  validatePlugin(meta: PluginMetadata): boolean {
    return typeof meta.name === 'string' && meta.name.trim().length > 0 &&
           typeof meta.version === 'string' && meta.version.length > 0 &&
           ['tool', 'formatter', 'extension'].includes(meta.type);
  }
}
