export interface ConfigLayer {
  name: string;
  config: Record<string, unknown>;
}

export interface MergerOptions {
  arrayMerge?: 'replace' | 'concat';
  policyLayer?: string;
}

export class ConfigPriorityMerger {
  private opts: MergerOptions;
  private _sources: Record<string, string> = {};
  private _merged: Record<string, unknown> = {};

  constructor(opts: MergerOptions = {}) {
    this.opts = opts;
  }

  merge(layers: ConfigLayer[]): Record<string, unknown> {
    this._sources = {};
    this._merged = {};

    // Find policy layer keys — those are locked
    const policyKeys = new Set<string>();
    if (this.opts.policyLayer) {
      const policyLayer = layers.find((l) => l.name === this.opts.policyLayer);
      if (policyLayer) {
        for (const k of Object.keys(policyLayer.config)) {
          policyKeys.add(k);
        }
      }
    }

    for (const layer of layers) {
      for (const [key, value] of Object.entries(layer.config)) {
        // Policy layer locks the key — once set, lower-priority layers can't override it
        // but since we process policy first (index 0) and higher index wins, we need special handling
        if (policyKeys.has(key) && layer.name !== this.opts.policyLayer) {
          // Skip — policy already set this key
          continue;
        }

        if (
          value !== null &&
          typeof value === 'object' &&
          !Array.isArray(value) &&
          typeof this._merged[key] === 'object' &&
          this._merged[key] !== null &&
          !Array.isArray(this._merged[key])
        ) {
          // Deep merge objects
          this._merged[key] = {
            ...(this._merged[key] as Record<string, unknown>),
            ...(value as Record<string, unknown>),
          };
        } else {
          this._merged[key] = value;
        }
        this._sources[key] = layer.name;
      }
    }

    return { ...this._merged };
  }

  sources(): Record<string, string> {
    return { ...this._sources };
  }

  report(): string {
    const lines: string[] = ['=== Config Effective Report ==='];
    for (const [key, value] of Object.entries(this._merged)) {
      const src = this._sources[key] ?? 'unknown';
      lines.push(`  ${key}: ${JSON.stringify(value)}  (from: ${src})`);
    }
    return lines.join('\n');
  }
}
