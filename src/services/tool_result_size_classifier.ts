export enum SizeClass {
  TINY = "TINY",       // < 100 chars
  SMALL = "SMALL",     // 100 – 2 000 chars
  MEDIUM = "MEDIUM",   // 2 000 – 20 000 chars
  LARGE = "LARGE",     // 20 000 – 100 000 chars
  HUGE = "HUGE",       // > 100 000 chars
}

interface Thresholds {
  tiny: number;
  small: number;
  medium: number;
  large: number;
}

const DEFAULTS: Thresholds = {
  tiny: 100,
  small: 2_000,
  medium: 20_000,
  large: 100_000,
};

const SUGGESTED_MAX: Record<SizeClass, number | undefined> = {
  [SizeClass.TINY]: undefined,
  [SizeClass.SMALL]: undefined,
  [SizeClass.MEDIUM]: 10_000,
  [SizeClass.LARGE]: 30_000,
  [SizeClass.HUGE]: 50_000,
};

export class ToolResultSizeClassifier {
  private readonly _t: Thresholds;

  constructor(thresholds?: Partial<Thresholds>) {
    this._t = { ...DEFAULTS, ...thresholds };
  }

  charCount(content: string): number {
    return content.length;
  }

  classify(content: string): SizeClass {
    const len = this.charCount(content);
    if (len < this._t.tiny) return SizeClass.TINY;
    if (len < this._t.small) return SizeClass.SMALL;
    if (len < this._t.medium) return SizeClass.MEDIUM;
    if (len < this._t.large) return SizeClass.LARGE;
    return SizeClass.HUGE;
  }

  needsTruncation(content: string): boolean {
    const cls = this.classify(content);
    return cls === SizeClass.LARGE || cls === SizeClass.HUGE;
  }

  suggestedMaxChars(cls: SizeClass): number | undefined {
    return SUGGESTED_MAX[cls];
  }
}
