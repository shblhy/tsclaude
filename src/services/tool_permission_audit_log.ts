interface AuditEntry {
  tool: string;
  decision: "allow" | "deny";
  reason: string;
  timestamp: number;
}

export class ToolPermissionAuditLog {
  private entries: AuditEntry[] = [];

  record(entry: AuditEntry): void {
    this.entries.push(entry);
  }

  get entryCount(): number {
    return this.entries.length;
  }

  get allowCount(): number {
    return this.entries.filter(e => e.decision === "allow").length;
  }

  get denyCount(): number {
    return this.entries.filter(e => e.decision === "deny").length;
  }

  get denyRate(): number {
    if (this.entries.length === 0) return 0;
    return this.denyCount / this.entries.length;
  }

  forTool(tool: string): AuditEntry[] {
    return this.entries.filter(e => e.tool === tool);
  }

  since(timestamp: number): AuditEntry[] {
    return this.entries.filter(e => e.timestamp > timestamp);
  }

  get mostDeniedTool(): string | undefined {
    const counts = new Map<string, number>();
    for (const e of this.entries) {
      if (e.decision === "deny") {
        counts.set(e.tool, (counts.get(e.tool) ?? 0) + 1);
      }
    }
    if (counts.size === 0) return undefined;
    let top: string | undefined;
    let max = 0;
    for (const [tool, count] of counts) {
      if (count > max) { max = count; top = tool; }
    }
    return top;
  }

  clear(): void {
    this.entries = [];
  }
}
