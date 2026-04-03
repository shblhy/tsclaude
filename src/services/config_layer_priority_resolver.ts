interface LayerEntry {
  name: string;
  config: Record<string, unknown>;
  priority: number;
}

export class ConfigLayerPriorityResolver {
  private layers: LayerEntry[] = [];

  setLayer(name: string, config: Record<string, unknown>, priority: number): void {
    const idx = this.layers.findIndex(l => l.name === name);
    if (idx >= 0) {
      this.layers[idx] = { name, config, priority };
    } else {
      this.layers.push({ name, config, priority });
    }
    this.layers.sort((a, b) => b.priority - a.priority);
  }

  removeLayer(name: string): void {
    this.layers = this.layers.filter(l => l.name !== name);
  }

  resolve(key: string): unknown {
    for (const layer of this.layers) {
      if (key in layer.config) return layer.config[key];
    }
    return undefined;
  }

  resolveWithSource(key: string): { value: unknown; source: string } | null {
    for (const layer of this.layers) {
      if (key in layer.config) return { value: layer.config[key], source: layer.name };
    }
    return null;
  }

  mergeAll(): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    // Apply from lowest to highest priority so higher overrides lower
    const sorted = [...this.layers].sort((a, b) => a.priority - b.priority);
    for (const layer of sorted) {
      Object.assign(result, layer.config);
    }
    return result;
  }

  getLayerNames(): string[] {
    return this.layers.map(l => l.name);
  }
}
