export class URLUtils {
  static parse(url: string): URL {
    return new URL(url);
  }

  static getParams(url: string): Record<string, string> {
    const urlObj = new URL(url);
    const params: Record<string, string> = {};
    urlObj.searchParams.forEach((value, key) => {
      params[key] = value;
    });
    return params;
  }

  static build(baseUrl: string, params: Record<string, string>): string {
    const url = new URL(baseUrl);
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value);
    });
    return url.toString();
  }

  static isValid(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  static getDomain(url: string): string {
    return new URL(url).hostname;
  }

  static join(base: string, ...parts: string[]): string {
    const url = new URL(base);
    url.pathname = [url.pathname, ...parts].join('/').replace(/\/+/g, '/');
    return url.toString();
  }

  static encode(value: string): string {
    return encodeURIComponent(value);
  }

  static decode(value: string): string {
    return decodeURIComponent(value);
  }
}
