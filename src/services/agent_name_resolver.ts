interface AgentDefinition {
  displayName: string;
  description: string;
}

const BUILT_IN_AGENTS: Record<string, AgentDefinition> = {
  "general-purpose": { displayName: "General Purpose", description: "All-around agent" },
  "Explore": { displayName: "Explore", description: "Exploration agent" },
  "Plan": { displayName: "Plan", description: "Planning agent" },
  "statusline-setup": { displayName: "Statusline Setup", description: "Status setup agent" },
  "magic-docs": { displayName: "Magic Docs", description: "Documentation agent" },
};

export class AgentNameResolver {
  private custom = new Map<string, AgentDefinition>();

  register(name: string, def: AgentDefinition): void {
    this.custom.set(name, def);
  }

  unregister(name: string): void {
    this.custom.delete(name);
  }

  resolve(name: string): string {
    return name;
  }

  isKnown(name: string): boolean {
    return name in BUILT_IN_AGENTS || this.custom.has(name);
  }

  getDisplayName(name: string): string {
    const def = BUILT_IN_AGENTS[name] ?? this.custom.get(name);
    return def?.displayName ?? name;
  }

  getDescription(name: string): string | undefined {
    const def = BUILT_IN_AGENTS[name] ?? this.custom.get(name);
    return def?.description;
  }

  normalize(name: string): string {
    return name.trim().toLowerCase().replace(/\s+/g, "-");
  }

  get allKnownNames(): string[] {
    return [...Object.keys(BUILT_IN_AGENTS), ...this.custom.keys()];
  }
}
