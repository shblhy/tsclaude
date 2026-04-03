export type OutputFormat = "text" | "json" | "markdown" | "table";

export class OutputFormatSelector {
  selectFormat(content: string): OutputFormat {
    if (!content) return "text";

    const trimmed = content.trim();

    // JSON detection
    if ((trimmed.startsWith("{") && trimmed.endsWith("}")) ||
        (trimmed.startsWith("[") && trimmed.endsWith("]"))) {
      try {
        JSON.parse(trimmed);
        return "json";
      } catch {
        // not valid JSON, continue
      }
    }

    // Table detection (tab-separated)
    if (trimmed.includes("\t")) {
      return "table";
    }

    // Markdown detection
    if (/^#{1,6}\s/m.test(content) ||
        /^```/m.test(content) ||
        /^- /m.test(content) ||
        /^\* /m.test(content)) {
      return "markdown";
    }

    return "text";
  }

  formatAsJson(jsonStr: string): string {
    try {
      return JSON.stringify(JSON.parse(jsonStr), null, 2);
    } catch {
      return jsonStr;
    }
  }

  truncateForDisplay(text: string, limit = 1000): string {
    if (text.length <= limit) return text;
    return text.slice(0, limit) + "...";
  }

  formatForTerminal(content: string, format: OutputFormat): string {
    if (format === "json") return this.formatAsJson(content);
    return content;
  }

  isStructured(format: OutputFormat): boolean {
    return format === "json" || format === "table";
  }
}
