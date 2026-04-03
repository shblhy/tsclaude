export type PartFactory = () => Promise<string | null>;

export interface SystemPromptPartLoaderOptions {
  separator?: string;
}

export class SystemPromptPartLoader {
  private readonly _parts: Map<string, PartFactory> = new Map();
  private readonly _order: string[] = [];
  private readonly _separator: string;

  constructor(opts: SystemPromptPartLoaderOptions = {}) {
    this._separator = opts.separator ?? "\n\n";
  }

  register(name: string, factory: PartFactory): void {
    if (!this._parts.has(name)) {
      this._order.push(name);
    }
    this._parts.set(name, factory);
  }

  unregister(name: string): void {
    this._parts.delete(name);
    const idx = this._order.indexOf(name);
    if (idx !== -1) this._order.splice(idx, 1);
  }

  async load(name: string): Promise<string | null> {
    const factory = this._parts.get(name);
    if (!factory) return null;
    return factory();
  }

  async loadAll(): Promise<Map<string, string | null>> {
    const result = new Map<string, string | null>();
    for (const name of this._order) {
      result.set(name, await this.load(name));
    }
    return result;
  }

  async assembleAll(): Promise<string> {
    const parts: string[] = [];
    for (const name of this._order) {
      const content = await this.load(name);
      if (content !== null && content !== "") {
        parts.push(content);
      }
    }
    return parts.join(this._separator);
  }

  registeredParts(): string[] {
    return [...this._order];
  }

  get partCount(): number {
    return this._parts.size;
  }
}
