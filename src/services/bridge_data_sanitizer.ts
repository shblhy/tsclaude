const PATTERNS = [
  { re: /sk-ant-[^\s]+/g, replacement: '[API_KEY]' },
  { re: /ghp_[^\s]+/g, replacement: '[GITHUB_TOKEN]' },
  { re: /password[=:]\s*\S+/gi, replacement: 'password=[REDACTED]' },
];

export const BridgeDataSanitizer = {
  sanitizeString(text: string): string {
    let result = text;
    for (const { re, replacement } of PATTERNS) {
      result = result.replace(re, replacement);
    }
    return result;
  },

  sanitize(data: unknown): unknown {
    if (typeof data === 'string') return this.sanitizeString(data);
    if (Array.isArray(data)) return data.map(item => this.sanitize(item));
    if (typeof data === 'object' && data !== null) {
      return Object.fromEntries(
        Object.entries(data as Record<string, unknown>).map(([k, v]) => [k, this.sanitize(v)])
      );
    }
    return data;
  },

  containsSensitiveData(text: string): boolean {
    return PATTERNS.some(({ re }) => {
      re.lastIndex = 0;
      return re.test(text);
    });
  },
};
