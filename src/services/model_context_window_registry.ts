interface ModelSpec { contextWindow: number; maxOutputTokens: number }

const BUILT_IN: Record<string, ModelSpec> = {
  'claude-3-sonnet': { contextWindow: 200000, maxOutputTokens: 8192 },
  'claude-3-haiku': { contextWindow: 200000, maxOutputTokens: 4096 },
  'claude-3-opus': { contextWindow: 200000, maxOutputTokens: 4096 },
  'claude-3-5-sonnet': { contextWindow: 200000, maxOutputTokens: 8192 },
  'claude-3-5-haiku': { contextWindow: 200000, maxOutputTokens: 8192 },
};
const DEFAULT_SPEC: ModelSpec = { contextWindow: 100000, maxOutputTokens: 4096 };

export class ModelContextWindowRegistry {
  private registry = new Map<string, ModelSpec>(Object.entries(BUILT_IN));

  register(model: string, spec: ModelSpec): void {
    this.registry.set(model, spec);
  }

  getContextWindow(model: string): number {
    return (this.registry.get(model) ?? DEFAULT_SPEC).contextWindow;
  }

  getMaxOutputTokens(model: string): number {
    return (this.registry.get(model) ?? DEFAULT_SPEC).maxOutputTokens;
  }

  supports200k(model: string): boolean {
    return this.getContextWindow(model) >= 200000;
  }

  getAllModels(): string[] {
    return Array.from(this.registry.keys());
  }
}
