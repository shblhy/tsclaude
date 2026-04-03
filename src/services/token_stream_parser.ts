type CodeBlockHandler = (language: string, content: string) => void;

export class TokenStreamParser {
  private _text = "";
  private _tokens: string[] = [];
  private _inCodeBlock = false;
  private _currentLanguage = "";
  private _codeBlockCount = 0;
  private _codeBlockContent = "";
  private codeBlockHandlers: CodeBlockHandler[] = [];

  get text(): string {
    return this._text;
  }

  get inCodeBlock(): boolean {
    return this._inCodeBlock;
  }

  get currentLanguage(): string {
    return this._currentLanguage;
  }

  get codeBlockCount(): number {
    return this._codeBlockCount;
  }

  get tokenCount(): number {
    return this._tokens.length;
  }

  get wordCount(): number {
    return this._text.trim().split(/\s+/).filter((w) => w.length > 0).length;
  }

  get sentences(): string[] {
    return this._text.split(/[.!?]/).map((s) => s.trim()).filter((s) => s.length > 0);
  }

  feed(token: string): void {
    this._tokens.push(token);
    this._text += token;

    // Process text for code blocks
    this._processCodeBlocks();
  }

  private _processCodeBlocks(): void {
    const text = this._text;

    // Find all fence markers in order of appearance
    const fenceRe = /```(\w*)/g;
    const fences: { index: number; lang: string }[] = [];
    let fm: RegExpExecArray | null;
    while ((fm = fenceRe.exec(text)) !== null) {
      fences.push({ index: fm.index, lang: fm[1] ?? "" });
    }

    // Pair fences: odd index = open, even index = close
    const prevCount = this._codeBlockCount;
    const completed: { lang: string; content: string }[] = [];

    for (let i = 0; i + 1 < fences.length; i += 2) {
      const open = fences[i];
      const close = fences[i + 1];
      const start = open.index + 3 + open.lang.length;
      const content = text.slice(start, close.index).replace(/^\n/, "").replace(/\n$/, "");
      completed.push({ lang: open.lang, content });
    }

    this._codeBlockCount = completed.length;

    // In a code block if there's an unmatched opening fence
    const openFenceIdx = fences.length % 2 === 1 ? fences.length - 1 : -1;
    if (openFenceIdx >= 0) {
      this._inCodeBlock = true;
      this._currentLanguage = fences[openFenceIdx].lang;
      const contentStart = fences[openFenceIdx].index + 3 + fences[openFenceIdx].lang.length;
      this._codeBlockContent = text.slice(contentStart).replace(/^\n/, "");
    } else {
      this._inCodeBlock = false;
      this._currentLanguage = "";
      this._codeBlockContent = "";
    }

    // Fire handlers only for newly completed blocks
    for (let i = prevCount; i < completed.length; i++) {
      const call = completed[i];
      for (const h of this.codeBlockHandlers) {
        h(call.lang, call.content);
      }
    }
  }

  lastN(n: number): string[] {
    return this._tokens.slice(-n);
  }

  onCodeBlock(handler: CodeBlockHandler): void {
    this.codeBlockHandlers.push(handler);
  }

  reset(): void {
    this._text = "";
    this._tokens = [];
    this._inCodeBlock = false;
    this._currentLanguage = "";
    this._codeBlockCount = 0;
    this._codeBlockContent = "";
  }
}
