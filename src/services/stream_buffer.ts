export class StreamBuffer {
  private buffer = '';

  constructor(private readonly threshold = 50) {}

  add(chunk: string): string | null {
    this.buffer += chunk;
    if (this.buffer.length >= this.threshold) {
      const result = this.buffer;
      this.buffer = '';
      return result;
    }
    return null;
  }

  flush(): string {
    const result = this.buffer;
    this.buffer = '';
    return result;
  }

  reset(): void {
    this.buffer = '';
  }
}
